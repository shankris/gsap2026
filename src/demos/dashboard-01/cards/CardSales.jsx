"use client";

// src/demos/dashboard-01/cards/CardSales.jsx

import { TrendingUp } from "lucide-react";
import salesData from "../data/sales.json";
import styles from "../Demo.module.css";
import NumberRoll from "../components/NumberRoll";

export default function CardSales({ period = "day" }) {
  const cardData = salesData[period];

  return (
    <section className={styles.kpiCard}>
      <div className={styles.kpiHeader}>
        <span className={styles.kpiTitle}>Sales</span>
        <span className={styles.kpiPeriod}>{cardData.periodLabel}</span>
      </div>

      <div className={styles.kpiMetric}>
        <NumberRoll
          value={`${cardData.value}%`}
          className={styles.kpiMetricValue}
        />
      </div>

      <div className={styles.kpiProgressInfo}>
        <span className={styles.kpiDescription}>Conversion rate</span>

        <span className={styles.kpiChange}>
          <TrendingUp
            size={14}
            strokeWidth={2}
          />
          <span>7%</span>
        </span>
      </div>

      <div
        className={styles.kpiProgress}
        role='progressbar'
        aria-label='Sales progress'
        aria-valuenow={cardData.progress}
        aria-valuemin='0'
        aria-valuemax='100'
      >
        <div
          className={styles.kpiProgressValue}
          style={{ width: `${cardData.progress}%` }}
        />
      </div>
    </section>
  );
}
