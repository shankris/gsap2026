"use client";

// src/demos/chart-04/Demo.jsx

import { useMemo, useState } from "react";
import data from "./data.json";
import styles from "./Demo.module.css";

const TICK_COUNT = 44;
const SOURCE_COLORS = ["source0", "source1", "source2", "source3", "source4"];
const formatNumber = (value) => new Intl.NumberFormat("en-US").format(value);

const formatShare = (value) => {
  if (value <= 0) return "0%";
  if (value < 0.01) return "<1%";
  return `${Math.round(value * 100)}%`;
};

export default function Chart04() {
  const [active, setActive] = useState(null);
  const [period, setPeriod] = useState("day");
  const periodData = data.periods[period];

  const items = useMemo(() => {
    const sorted = [...periodData.data].sort((a, b) => b.value - a.value);
    const total = sorted.reduce((sum, item) => sum + item.value, 0);

    return sorted.map((item, index) => ({
      ...item,
      share: total > 0 ? item.value / total : 0,
      color: SOURCE_COLORS[index % SOURCE_COLORS.length],
    }));
  }, [periodData]);

  const itemMap = useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);

  const total = items.reduce((sum, item) => sum + item.value, 0);
  const signUps = periodData.signUps;
  const conversionRate = total > 0 ? (signUps / total) * 100 : 0;

  const activeItem = items.find((item) => item.id === active);

  const tickItems = useMemo(() => {
    const counts = items.map((item) => Math.floor(item.share * TICK_COUNT));

    const remaining = TICK_COUNT - counts.reduce((sum, count) => sum + count, 0);

    const fractions = items
      .map((item, index) => ({
        index,
        fraction: item.share * TICK_COUNT - counts[index],
      }))
      .sort((a, b) => b.fraction - a.fraction);

    for (let i = 0; i < remaining; i += 1) {
      counts[fractions[i].index] += 1;
    }

    return items.flatMap((item, index) => Array.from({ length: counts[index] }, () => item.id));
  }, [items]);

  const gauge = {
    width: 320,
    height: 176,
    centerX: 160,
    centerY: 160,
    innerRadius: 110,
    outerRadius: 146,
  };

  const angleOf = (unit) => Math.PI - (unit / TICK_COUNT) * Math.PI;

  const roundCoordinate = (value) => Number(value.toFixed(3));

  const getPoint = (radius, angle) => ({
    x: roundCoordinate(gauge.centerX + radius * Math.cos(angle)),
    y: roundCoordinate(gauge.centerY - radius * Math.sin(angle)),
  });

  return (
    <div className={styles.demo}>
      <section className={styles.card}>
        <header className={styles.header}>
          <div className={styles.heading}>
            <h2>{data.title}</h2>
            <span>{periodData.caption}</span>
          </div>
          <div className={styles.periods}>
            {[
              { id: "day", label: "Day" },
              { id: "week", label: "Week" },
              { id: "month", label: "Month" },
            ].map((item) => (
              <button
                key={item.id}
                type='button'
                className={`${styles.periodButton} ${period === item.id ? styles.periodActive : ""}`}
                onClick={() => {
                  setPeriod(item.id);
                  setActive(null);
                }}
                aria-pressed={period === item.id}
              >
                {item.label}
              </button>
            ))}
          </div>
        </header>

        <div className={styles.chartArea}>
          <div className={styles.tooltipSlot}>
            {activeItem && (
              <div className={styles.tooltip}>
                <span className={styles.tooltipTitle}>{activeItem.label}</span>

                <strong>{formatNumber(activeItem.value)} visits</strong>

                <div className={styles.tooltipShare}>
                  <span>Share</span>
                  <span>{formatShare(activeItem.share)}</span>
                </div>
              </div>
            )}
          </div>

          <div className={styles.gauge}>
            <svg
              viewBox={`0 0 ${gauge.width} ${gauge.height}`}
              role='img'
              aria-label={`${formatNumber(total)} total visits`}
            >
              {tickItems.map((key, index) => {
                const item = itemMap.get(key);
                const angle = angleOf(index + 0.5);
                const isActive = active === key;

                const innerRadius = isActive ? gauge.innerRadius - 4 : gauge.innerRadius;

                const start = getPoint(innerRadius, angle);
                const end = getPoint(gauge.outerRadius, angle);

                return (
                  <g key={index}>
                    <line
                      x1={start.x}
                      y1={start.y}
                      x2={end.x}
                      y2={end.y}
                      className={`${styles.tick} ${styles[item.color]}`}
                      data-active={isActive}
                      data-muted={active !== null && !isActive}
                    />

                    <line
                      x1={start.x}
                      y1={start.y}
                      x2={end.x}
                      y2={end.y}
                      className={styles.tickHitArea}
                      onPointerEnter={() => setActive(key)}
                      onPointerLeave={() => setActive(null)}
                    />
                  </g>
                );
              })}
            </svg>

            <div className={styles.gaugeCenter}>
              <strong>{formatNumber(total)}</strong>
              <span>visits</span>
            </div>
          </div>
        </div>

        <div className={styles.legend}>
          {items.map((item) => {
            const isActive = active === item.id;

            return (
              <button
                key={item.id}
                type='button'
                className={`${styles.legendItem} ${active !== null && !isActive ? styles.legendMuted : ""} ${isActive ? styles.legendActive : ""}`}
                onPointerEnter={() => setActive(item.id)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(item.id)}
                onBlur={() => setActive(null)}
              >
                <span className={`${styles.legendDot} ${styles[item.color]}`} />

                <span className={styles.legendLabel}>{item.label}</span>

                <span className={styles.legendValue}>{formatNumber(item.value)}</span>

                <span className={styles.legendShare}>{formatShare(item.share)}</span>
              </button>
            );
          })}
        </div>

        <div className={styles.conversion}>
          <div className={styles.conversionHeader}>
            <span>Visit to sign-up</span>
            <strong>{conversionRate.toFixed(1)}%</strong>
          </div>

          <progress
            className={styles.progress}
            value={conversionRate}
            max='100'
            aria-label='Visit to sign-up conversion rate'
          />

          <p>
            {formatNumber(signUps)} sign-ups from {formatNumber(total)} visits
          </p>
        </div>
      </section>
    </div>
  );
}
