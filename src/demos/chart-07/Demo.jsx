/* src/demos/chart-07/Demo.jsx */
"use client";

import { useMemo, useState } from "react";
import styles from "./Demo.module.css";
import chartData from "./data.json";

const BAR_COUNT = 60;

const formatNumber = (value) => new Intl.NumberFormat("en-US").format(value);

const formatShare = (share) => (share <= 0 ? "0%" : share < 0.01 ? "<1%" : `${Math.round(share * 100)}%`);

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

function Barcode({ items, active, onActive }) {
  const totalVisits = items.reduce((total, country) => total + country.value, 0);
  const bars = useMemo(() => allocateUnits(items, BAR_COUNT), [items]);

  const colorMap = new Map(items.map((item) => [item.key, item.color]));

  const activeItem = items.find((item) => item.key === active);

  return (
    <div className={styles.barcodeSection}>
      <div className={styles.tooltipSlot}>
        {activeItem && (
          <div className={styles.tooltip}>
            <span className={`${styles.tooltipDot} ${styles[activeItem.color]}`} />

            <span className={styles.tooltipLabel}>{activeItem.label}</span>

            <strong>{formatNumber(activeItem.value)} visits</strong>

            <span className={styles.tooltipShare}>{formatShare(activeItem.share)}</span>
          </div>
        )}
      </div>

      <div className={styles.totalVisits}>
        <span className={styles.totalLabel}>Total visits</span>
        <strong>{totalVisits.toLocaleString("en-US")}</strong>
      </div>

      <div
        className={styles.barcode}
        role='group'
        aria-label='Visitors by country'
      >
        {bars.map((key, index) => {
          const color = colorMap.get(key);
          const highlighted = active === key;

          return (
            <button
              key={`${key}-${index}`}
              type='button'
              className={`${styles.bar} ${styles[color]} ${active !== null && !highlighted ? styles.barDimmed : ""}`}
              aria-label={`Highlight ${items.find((item) => item.key === key)?.label}`}
              onPointerEnter={() => onActive(key)}
              onPointerLeave={() => onActive(null)}
              onFocus={() => onActive(key)}
              onBlur={() => onActive(null)}
            />
          );
        })}
      </div>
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
          tabIndex={0}
          onPointerEnter={() => onActive(item.key)}
          onPointerLeave={() => onActive(null)}
          onFocus={() => onActive(item.key)}
          onBlur={() => onActive(null)}
        >
          <span className={`${styles.legendDot} ${styles[item.color]}`} />

          <span className={styles.countryCode}>{item.code}</span>

          <span className={styles.countryName}>{item.label}</span>

          <span className={styles.countryValue}>{formatNumber(item.value)}</span>

          <span className={styles.countryShare}>{formatShare(item.share)}</span>
        </div>
      ))}
    </div>
  );
}

export default function Chart07() {
  const [active, setActive] = useState(null);

  const items = useMemo(() => {
    const sorted = [...chartData.data].sort((a, b) => b.value - a.value);

    const total = sorted.reduce((sum, item) => sum + item.value, 0) || 1;

    return sorted.map((item) => ({
      ...item,
      key: item.code,
      share: item.value / total,
    }));
  }, []);

  return (
    <section className={styles.card}>
      <header className={styles.header}>
        <div>
          <h3 className={styles.title}>{chartData.title}</h3>
          <p className={styles.caption}>{chartData.caption}</p>
        </div>
      </header>

      <Barcode
        items={items}
        active={active}
        onActive={setActive}
      />

      <Legend
        items={items}
        active={active}
        onActive={setActive}
      />
    </section>
  );
}
