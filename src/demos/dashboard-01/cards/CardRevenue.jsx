"use client";

// src/demos/dashboard-01/cards/CardRevenue.jsx

import { TrendingUp } from "lucide-react";
import revenueData from "../data/revenue.json";
import styles from "../Demo.module.css";

export default function CardRevenue({ period = "day", periodLabel }) {
  const cardData = revenueData[period];

  return (
    <section className={styles.kpiCard}>
      <div className={styles.kpiHeader}>
        <span className={styles.kpiTitle}>Revenue</span>
        <span className={styles.kpiPeriod}>{periodLabel}</span>
      </div>

      <div className={styles.kpiMetric}>
        <span className={styles.kpiMetricValue}>{cardData.value}</span>
      </div>

      <div className={styles.kpiProgressInfo}>
        <span className={styles.kpiDescription}>Compared to previous period</span>

        <span className={styles.kpiChange}>
          <TrendingUp
            size={14}
            strokeWidth={2}
          />
          <span>{cardData.change}%</span>
        </span>
      </div>

      <div
        className={styles.kpiProgress}
        role='progressbar'
        aria-label='Revenue progress'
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
