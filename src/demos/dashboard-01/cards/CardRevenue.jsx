"use client";

// src/demos/dashboard-01/cards/CardRevenue.jsx

import { useLayoutEffect, useRef, useState } from "react";
import { TrendingUp } from "lucide-react";
import { gsap } from "gsap";
import revenueData from "../data/revenue.json";
import styles from "../Demo.module.css";
import NumberRoll from "../components/NumberRoll";

const formatValue = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

export default function CardRevenue({ period = "1d" }) {
  const cardData = revenueData[period];
  const chartRef = useRef(null);
  const [activeBar, setActiveBar] = useState(null);

  const chartData = cardData.chart || [];
  const maxValue = Math.max(...chartData, 1);

  useLayoutEffect(() => {
    const container = chartRef.current;

    if (!container) return;

    const bars = container.querySelectorAll(`.${styles.revenueBar}`);

    gsap.killTweensOf(bars);

    gsap.set(bars, {
      scaleY: 0,
      transformOrigin: "bottom",
    });

    gsap.to(bars, {
      scaleY: 1,
      duration: 0.7,
      stagger: 0.055,
      ease: "power3.out",
    });

    return () => gsap.killTweensOf(bars);
  }, [period, chartData]);

  return (
    <section className={styles.kpiCard}>
      <div className={styles.kpiHeader}>
        <span className={styles.kpiTitle}>Revenue</span>
        <span className={styles.kpiPeriod}>{cardData.periodLabel}</span>
      </div>

      <div className={styles.revenueMetric}>
        <NumberRoll
          value={cardData.value}
          className={styles.kpiMetricValue}
        />

        <span className={styles.kpiChange}>
          <TrendingUp
            size={14}
            strokeWidth={2}
          />
          <span>{cardData.change}%</span>
        </span>
      </div>

      <div
        className={styles.revenueChart}
        ref={chartRef}
        onPointerLeave={() => setActiveBar(null)}
        role='group'
        aria-label={`Revenue chart for ${cardData.periodLabel}`}
      >
        {chartData.map((value, index) => {
          const barHeight = (value / maxValue) * 100;

          return (
            <div
              key={`${period}-${index}`}
              className={styles.revenueBarWrap}
              onPointerEnter={() => setActiveBar(index)}
              onFocus={() => setActiveBar(index)}
              onBlur={() => setActiveBar(null)}
              tabIndex={0}
              aria-label={`Revenue: ${formatValue(value)}`}
            >
              {activeBar === index && <span className={styles.revenueTooltip}>{formatValue(value)}</span>}

              <span
                className={styles.revenueBar}
                style={{ height: `${barHeight}%` }}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
