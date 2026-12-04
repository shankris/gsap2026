"use client";

// src/demos/dashboard-01/components/PeriodSelector.jsx

import { motion } from "motion/react";
import styles from "./PeriodSelector.module.css";

const periods = [
  { value: "1d", label: "1d" },
  { value: "1w", label: "1w" },
  { value: "1m", label: "1m" },
  { value: "2m", label: "2m" },
  { value: "3m", label: "3m" },
  { value: "6m", label: "6m" },
  { value: "1y", label: "1y" },
];

export default function PeriodSelector({ value, onChange }) {
  return (
    <div
      className={styles.selector}
      role='group'
      aria-label='Chart period'
    >
      {periods.map((period) => {
        const isActive = value === period.value;

        return (
          <button
            key={period.value}
            type='button'
            className={`${styles.button} ${isActive ? styles.active : ""}`}
            onClick={() => onChange(period.value)}
            aria-pressed={isActive}
          >
            {isActive && (
              <motion.span
                className={styles.activeBackground}
                layoutId='period-selector-active'
                transition={{
                  type: "spring",
                  stiffness: 380,
                  damping: 32,
                }}
              />
            )}

            <span className={styles.buttonLabel}>{period.label}</span>
          </button>
        );
      })}
    </div>
  );
}
