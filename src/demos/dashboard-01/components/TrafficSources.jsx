"use client";

// src/demos/dashboard-01/components/TrafficSources.jsx

import { useMemo, useState } from "react";
import styles from "./TrafficSources.module.css";
import NumberRoll from "./NumberRoll";

const GAUGE_TICKS = 44;

const formatNumber = (value) => new Intl.NumberFormat("en-US").format(value);
const formatShare = (share) => (share < 0.01 ? "<1%" : `${Math.round(share * 100)}%`);
const roundCoordinate = (value) => Number(value.toFixed(3));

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

  let spare = units - counts.reduce((sum, count) => sum + count, 0);

  for (let i = 0; spare > 0; i = (i + 1) % order.length, spare--) {
    counts[order[i].index] += 1;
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

export default function TrafficSources({ data, signUps, caption }) {
  const [active, setActive] = useState(null);

  const items = useMemo(() => {
    const total = data.reduce((sum, item) => sum + item.value, 0);

    return [...data]
      .sort((a, b) => b.value - a.value)
      .map((item, index) => ({
        ...item,
        key: item.label,
        share: total ? item.value / total : 0,
        colorClass: `source${index}`,
      }));
  }, [data]);

  const total = items.reduce((sum, item) => sum + item.value, 0);
  const rate = total ? signUps / total : 0;

  const keys = useMemo(() => allocateUnits(items, GAUGE_TICKS), [items]);

  const activeItem = items.find((item) => item.key === active);

  const cx = 160;
  const cy = 160;
  const innerRadius = 110;
  const outerRadius = 146;
  const width = 320;
  const height = 176;

  const angleOf = (unit) => Math.PI - (unit / GAUGE_TICKS) * Math.PI;

  const activeRange = activeItem
    ? {
        first: keys.indexOf(activeItem.key),
        last: keys.lastIndexOf(activeItem.key),
      }
    : null;

  const tipAngle = activeRange ? angleOf((activeRange.first + activeRange.last + 1) / 2) : Math.PI / 2;

  return (
    <section className={styles.card}>
      <header className={styles.header}>
        <div>
          <h3>Traffic sources</h3>
          <p>{caption}</p>
        </div>
      </header>

      <div className={styles.gauge}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role='img'
          aria-label={`${formatNumber(total)} visits by traffic source`}
        >
          {keys.map((key, index) => {
            const item = items.find((entry) => entry.key === key);
            const angle = angleOf(index + 0.5);
            const isActive = active === key;

            const radius = isActive ? innerRadius - 4 : innerRadius;

            const x1 = roundCoordinate(cx + radius * Math.cos(angle));
            const y1 = roundCoordinate(cy - radius * Math.sin(angle));
            const x2 = roundCoordinate(cx + outerRadius * Math.cos(angle));
            const y2 = roundCoordinate(cy - outerRadius * Math.sin(angle));

            return (
              <g key={index}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  className={`${styles.tick} ${styles[item.colorClass]} ${active !== null && !isActive ? styles.dimmed : ""}`}
                />

                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  className={styles.hitArea}
                  onPointerEnter={() => setActive(key)}
                  onPointerLeave={() => setActive(null)}
                />
              </g>
            );
          })}
        </svg>

        {/* <div className={styles.gaugeCenter}>
          <strong>{formatNumber(total)}</strong>
          <span>visits</span>
        </div> */}

        <div className={styles.gaugeCenter}>
          <strong>
            <NumberRoll value={total} />
          </strong>
          <span>visits</span>
        </div>

        {activeItem && (
          <div
            className={styles.gaugeTooltip}
            style={{
              left: `${((cx + (outerRadius + 4) * Math.cos(tipAngle)) / width) * 100}%`,
              top: `${((cy - (outerRadius + 4) * Math.sin(tipAngle)) / height) * 100}%`,
            }}
          >
            <strong>{activeItem.label}</strong>
            <span>{formatNumber(activeItem.value)} visits</span>
            <small>{formatShare(activeItem.share)} share</small>
          </div>
        )}
      </div>

      <div className={styles.legend}>
        {items.map((item) => (
          <button
            key={item.key}
            type='button'
            className={`${styles.legendRow} ${active !== null && active !== item.key ? styles.legendDimmed : ""}`}
            onPointerEnter={() => setActive(item.key)}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive(item.key)}
            onBlur={() => setActive(null)}
            onClick={() => setActive(active === item.key ? null : item.key)}
            aria-pressed={active === item.key}
          >
            <span className={`${styles.dot} ${styles[item.colorClass]}`} />
            <span className={styles.legendLabel}>{item.label}</span>
            <span className={styles.legendValue}>{formatNumber(item.value)}</span>
            <span className={styles.legendShare}>{formatShare(item.share)}</span>
          </button>
        ))}
      </div>

      <div className={styles.conversion}>
        <div className={styles.conversionHeader}>
          <span>Visit to sign-up</span>
          <strong>{rate === 0 ? "0%" : `${(rate * 100).toFixed(rate < 0.1 ? 1 : 0)}%`}</strong>
        </div>

        <div className={styles.progress}>
          <svg
            viewBox='0 0 100 8'
            preserveAspectRatio='none'
          >
            <rect
              x='0'
              y='0'
              width='100'
              height='8'
              rx='4'
              className={styles.progressTrack}
            />
            <rect
              x='0'
              y='0'
              width={Math.min(rate, 1) * 100}
              height='8'
              rx='4'
              className={styles.progressFill}
            />
          </svg>
        </div>

        <p>
          {formatNumber(signUps)} sign-ups from {formatNumber(total)} visits
        </p>
      </div>
    </section>
  );
}
