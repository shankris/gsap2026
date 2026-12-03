"use client";

// src/demos/dashboard-01/components/PeriodSelector.jsx

import styles from "./PeriodSelector.module.css";

const periods = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

export default function PeriodSelector({ value, onChange }) {
  return (
    <div
      className={styles.selector}
      role='group'
      aria-label='Chart period'
    >
      {periods.map((period) => (
        <button
          key={period.value}
          type='button'
          className={`${styles.button} ${value === period.value ? styles.active : ""}`}
          onClick={() => onChange(period.value)}
          aria-pressed={value === period.value}
        >
          {period.label}
        </button>
      ))}
    </div>
  );
}
