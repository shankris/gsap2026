"use client";

// src/demos/dashboard-01/components/VisitorsByCountry.jsx

import { useMemo, useState } from "react";
import styles from "./VisitorsByCountry.module.css";

const BAR_COUNT = 60;

const formatNumber = (value) => new Intl.NumberFormat("en-US").format(value);

const formatShare = (share) => (share < 0.01 ? "<1%" : `${Math.round(share * 100)}%`);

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

export default function VisitorsByCountry({ data, caption }) {
  const [active, setActive] = useState(null);

  const items = useMemo(() => {
    const total = data.reduce((sum, item) => sum + item.value, 0);

    return [...data]
      .sort((a, b) => b.value - a.value)
      .map((item, index) => ({
        ...item,
        key: item.label,
        share: total ? item.value / total : 0,
        colorClass: `country${index}`,
      }));
  }, [data]);

  const keys = useMemo(() => allocateUnits(items, BAR_COUNT), [items]);

  const activeItem = items.find((item) => item.key === active);

  const activeRange = activeItem
    ? {
        first: keys.indexOf(activeItem.key),
        last: keys.lastIndexOf(activeItem.key),
      }
    : null;

  return (
    <section className={styles.card}>
      <header className={styles.header}>
        <div>
          <h3>Visitors by country</h3>
          <p>{caption}</p>
        </div>
      </header>

      <div className={styles.barcode}>
        <div
          className={styles.bars}
          role='group'
          aria-label='Visitors by country'
        >
          {keys.map((key, index) => {
            const item = items.find((entry) => entry.key === key);

            return (
              <button
                key={index}
                type='button'
                aria-label={`${item.label}: ${formatShare(item.share)}`}
                className={`${styles.bar} ${styles[item.colorClass]} ${active !== null && active !== key ? styles.barDimmed : ""}`}
                onPointerEnter={() => setActive(key)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(key)}
                onBlur={() => setActive(null)}
                onClick={() => setActive(active === key ? null : key)}
              />
            );
          })}
        </div>

        {activeItem && activeRange && (
          <div className={styles.tooltip}>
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

            <span className={styles.countryCode}>{item.code}</span>

            <span className={styles.legendLabel}>{item.label}</span>

            <span className={styles.legendValue}>{formatNumber(item.value)}</span>

            <span className={styles.legendShare}>{formatShare(item.share)}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
