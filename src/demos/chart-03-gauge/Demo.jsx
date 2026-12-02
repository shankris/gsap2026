/* src/demos/chart-03-gauge/Demo.jsx */
"use client";

import { useMemo, useState } from "react";
import styles from "./Demo.module.css";
import chartData from "./data.json";

const GAUGE_TICKS = 44;

const formatNumber = (value) => new Intl.NumberFormat("en-US").format(value);

const formatShare = (share) => (share <= 0 ? "0%" : share < 0.01 ? "<1%" : `${Math.round(share * 100)}%`);

function getColors(count) {
  return Array.from({ length: count }, (_, index) => {
    if (index === 0) return "var(--gauge-accent)";

    const percentage = Math.round(100 - (index / Math.max(count - 1, 1)) * 60);

    return `color-mix(in oklab, var(--gauge-accent) ${percentage}%, var(--gauge-card))`;
  });
}

function allocateUnits(items, units) {
  const live = items.filter((item) => item.value > 0);
  const total = live.reduce((sum, item) => sum + item.value, 0);

  if (!live.length || !total) return [];

  const counts = live.map((item) => Math.floor((item.value / total) * units));

  const order = live
    .map((item, index) => ({
      index,
      remainder: (item.value / total) * units - counts[index],
    }))
    .sort((a, b) => b.remainder - a.remainder);

  let spare = units - counts.reduce((sum, value) => sum + value, 0);

  for (let index = 0; spare > 0; index = (index + 1) % order.length) {
    counts[order[index].index] += 1;
    spare -= 1;
  }

  counts.forEach((count, index) => {
    if (count > 0) return;

    const donor = counts.indexOf(Math.max(...counts));

    if (counts[donor] > 1) {
      counts[donor] -= 1;
      counts[index] = 1;
    }
  });

  return live.flatMap((item, index) => Array.from({ length: counts[index] }, () => item.key));
}

function TrafficGauge({ items, total, active, onActive }) {
  const width = 320;
  const height = 176;
  const centerX = width / 2;
  const centerY = 160;
  const innerRadius = 110;
  const outerRadius = 146;

  const ticks = useMemo(() => allocateUnits(items, GAUGE_TICKS), [items]);

  const colorMap = new Map(items.map((item) => [item.key, item.color]));

  const activeItem = items.find((item) => item.key === active);

  return (
    <div className={styles.gauge}>
      <div className={styles.tooltipSlot}>
        {activeItem && (
          <div className={styles.gaugeTooltip}>
            <span
              className={styles.tooltipDot}
              style={{ background: activeItem.color }}
            />
            <span className={styles.tooltipLabel}>{activeItem.label}</span>
            <strong>{formatNumber(activeItem.value)}</strong>
            <span className={styles.tooltipShare}>{formatShare(activeItem.share)}</span>
          </div>
        )}
      </div>

      <svg
        className={styles.gaugeSvg}
        viewBox={`0 0 ${width} ${height}`}
        role='img'
        aria-label={`${formatNumber(total)} visits`}
      >
        {ticks.map((key, index) => {
          const angle = Math.PI - ((index + 0.5) / GAUGE_TICKS) * Math.PI;

          const highlighted = active === key;
          const dimmed = active !== null && !highlighted;

          const radius = highlighted ? innerRadius - 4 : innerRadius;

          const x1 = centerX + radius * Math.cos(angle);
          const y1 = centerY - radius * Math.sin(angle);
          const x2 = centerX + outerRadius * Math.cos(angle);
          const y2 = centerY - outerRadius * Math.sin(angle);

          return (
            <g key={index}>
              <line
                className={styles.gaugeTick}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={colorMap.get(key)}
                strokeWidth='4'
                strokeLinecap='round'
                opacity={dimmed ? 0.22 : 1}
              />

              <line
                className={styles.gaugeHitArea}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                strokeWidth='14'
                stroke='transparent'
                tabIndex='0'
                role='button'
                aria-label={`Highlight ${items.find((item) => item.key === key)?.label}`}
                onPointerEnter={() => onActive(key)}
                onPointerLeave={() => onActive(null)}
                onFocus={() => onActive(key)}
                onBlur={() => onActive(null)}
              />
            </g>
          );
        })}
      </svg>

      <div className={styles.gaugeCenter}>
        <div className={styles.total}>{formatNumber(total)}</div>
        <div className={styles.totalCaption}>{total === 1 ? "visit" : "visits"}</div>
      </div>

      {activeItem && (
        <div className={styles.gaugeTooltip}>
          <span
            className={styles.tooltipDot}
            style={{ background: activeItem.color }}
          />
          <span className={styles.tooltipLabel}>{activeItem.label}</span>
          <strong>{formatNumber(activeItem.value)}</strong>
          <span className={styles.tooltipShare}>{formatShare(activeItem.share)}</span>
        </div>
      )}
    </div>
  );
}

function Legend({ items, active, onActive }) {
  return (
    <div
      className={styles.legend}
      role='list'
    >
      {items.map((item) => (
        <div
          key={item.key}
          className={`${styles.legendRow} ${active !== null && active !== item.key ? styles.legendDimmed : ""}`}
          role='listitem'
          tabIndex='0'
          onPointerEnter={() => onActive(item.key)}
          onPointerLeave={() => onActive(null)}
          onFocus={() => onActive(item.key)}
          onBlur={() => onActive(null)}
        >
          <span
            className={styles.legendDot}
            style={{ background: item.color }}
          />

          <span className={styles.legendLabel}>{item.label}</span>

          <span className={styles.legendValue}>{formatNumber(item.value)}</span>

          <span className={styles.legendShare}>{formatShare(item.share)}</span>
        </div>
      ))}
    </div>
  );
}

function ConversionRate({ signUps, visits }) {
  const rate = visits > 0 ? signUps / visits : 0;
  const percentage = rate * 100;

  return (
    <div className={styles.conversion}>
      <div className={styles.conversionHeader}>
        <span>Visit to sign-up</span>
        <strong>{rate === 0 ? "0%" : `${percentage.toFixed(rate < 0.1 ? 1 : 0)}%`}</strong>
      </div>

      <div
        className={styles.progressTrack}
        role='progressbar'
        aria-valuenow={percentage}
        aria-valuemin='0'
        aria-valuemax='100'
        aria-label='Visit to sign-up conversion rate'
      >
        <svg
          className={styles.progressSvg}
          viewBox='0 0 100 8'
          preserveAspectRatio='none'
        >
          <rect
            className={styles.progressFill}
            x='0'
            y='0'
            width={Math.min(Math.max(percentage, 0), 100)}
            height='8'
            rx='4'
          />
        </svg>
      </div>

      <p className={styles.conversionCaption}>
        {formatNumber(signUps)} sign-ups from {formatNumber(visits)} visits
      </p>
    </div>
  );
}

export default function Chart03Gauge() {
  const [active, setActive] = useState(null);

  const items = useMemo(() => {
    const sorted = [...chartData.data].sort((a, b) => b.value - a.value);

    const total = sorted.reduce((sum, item) => sum + item.value, 0) || 1;

    const colors = getColors(sorted.length);

    return sorted.map((item, index) => ({
      ...item,
      key: item.label,
      share: item.value / total,
      color: colors[index],
    }));
  }, []);

  const total = items.reduce((sum, item) => sum + item.value, 0);

  return (
    <section className={styles.card}>
      <header className={styles.header}>
        <div>
          <h3 className={styles.title}>{chartData.title}</h3>
          <p className={styles.caption}>{chartData.caption}</p>
        </div>
      </header>

      <TrafficGauge
        items={items}
        total={total}
        active={active}
        onActive={setActive}
      />

      <Legend
        items={items}
        active={active}
        onActive={setActive}
      />

      <ConversionRate
        signUps={chartData.signUps}
        visits={total}
      />
    </section>
  );
}
