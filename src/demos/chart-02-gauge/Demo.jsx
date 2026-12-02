/* src/demos/chart-02-gauge/Demo.jsx */
"use client";

import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Users } from "lucide-react";
import styles from "./Demo.module.css";
import chartData from "./data.json";

const COLORS = ["#315E4B", "#6D9A7D", "#A8BFA9", "#D0A46C", "#D9D9D2"];
const DOT_CLASSES = [styles.dotDirect, styles.dotGoogle, styles.dotGithub, styles.dotTwitter, styles.dotLinkedin];
const SIZE = 220;
const STROKE = 22;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function Chart02Gauge() {
  const [activeIndex, setActiveIndex] = useState(null);
  const shouldReduceMotion = useReducedMotion();

  const total = useMemo(() => chartData.sources.reduce((sum, source) => sum + source.value, 0), []);

  const segments = useMemo(() => {
    let offset = 0;

    return chartData.sources.map((source, index) => {
      const percentage = (source.value / total) * 100;
      const length = (percentage / 100) * CIRCUMFERENCE;

      const segment = {
        ...source,
        index,
        percentage,
        length,
        offset,
      };

      offset += length;

      return segment;
    });
  }, [total]);

  const activeSource = activeIndex === null ? null : segments[activeIndex];

  const formatNumber = (value) => new Intl.NumberFormat("en-US").format(value);

  return (
    <section className={styles.card}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>ANALYTICS</p>
          <h2 className={styles.title}>{chartData.title}</h2>
          <p className={styles.caption}>{chartData.caption}</p>
        </div>

        <button
          type='button'
          className={styles.periodButton}
          aria-label='Current reporting period'
        >
          Today
          <ArrowUpRight size={15} />
        </button>
      </header>

      <div className={styles.chartArea}>
        <div className={styles.chart}>
          <svg
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            className={styles.donut}
            role='img'
            aria-label={`Traffic sources, ${formatNumber(total)} total visits`}
          >
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill='none'
              stroke='#F0F0EB'
              strokeWidth={STROKE}
            />

            {segments.map((segment) => (
              <motion.circle
                key={segment.label}
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                fill='none'
                stroke={COLORS[segment.index]}
                strokeWidth={activeIndex === segment.index ? STROKE + 5 : STROKE}
                strokeLinecap='butt'
                strokeDasharray={`${segment.length} ${CIRCUMFERENCE - segment.length}`}
                strokeDashoffset={-segment.offset}
                initial={shouldReduceMotion ? false : { opacity: 0, strokeDasharray: `0 ${CIRCUMFERENCE}` }}
                animate={{
                  opacity: 1,
                  strokeDasharray: `${segment.length} ${CIRCUMFERENCE - segment.length}`,
                  strokeWidth: activeIndex === segment.index ? STROKE + 5 : STROKE,
                }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.8,
                  delay: shouldReduceMotion ? 0 : segment.index * 0.12,
                  ease: "easeOut",
                }}
                transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
                className={styles.segment}
                onMouseEnter={() => setActiveIndex(segment.index)}
                onMouseLeave={() => setActiveIndex(null)}
                onFocus={() => setActiveIndex(segment.index)}
                onBlur={() => setActiveIndex(null)}
                tabIndex={0}
              />
            ))}
          </svg>

          <div className={styles.chartCenter}>
            <span className={styles.centerLabel}>{activeSource ? activeSource.label : "Total visits"}</span>

            <motion.strong
              key={activeSource?.value ?? total}
              className={styles.centerValue}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              {formatNumber(activeSource?.value ?? total)}
            </motion.strong>

            <span className={styles.centerMeta}>{activeSource ? `${activeSource.percentage.toFixed(1)}% of traffic` : "Across all sources"}</span>
          </div>
        </div>
      </div>

      <div className={styles.divider} />

      <div className={styles.legendHeader}>
        <span>Source</span>
        <span>Visitors</span>
      </div>

      <div className={styles.sourceList}>
        {segments.map((segment) => (
          <button
            key={segment.label}
            type='button'
            className={`${styles.sourceRow} ${activeIndex === segment.index ? styles.activeRow : ""}`}
            onMouseEnter={() => setActiveIndex(segment.index)}
            onMouseLeave={() => setActiveIndex(null)}
            onFocus={() => setActiveIndex(segment.index)}
            onBlur={() => setActiveIndex(null)}
            onClick={() => setActiveIndex((current) => (current === segment.index ? null : segment.index))}
          >
            <span className={styles.sourceName}>
              <span className={`${styles.sourceDot} ${DOT_CLASSES[segment.index]}`} />
              {segment.label}
            </span>

            <span className={styles.sourceNumbers}>
              <strong>{formatNumber(segment.value)}</strong>
              <span>{segment.percentage.toFixed(1)}%</span>
            </span>
          </button>
        ))}
      </div>

      <footer className={styles.footer}>
        <div className={styles.signupIcon}>
          <Users
            size={17}
            strokeWidth={1.8}
          />
        </div>

        <div className={styles.signupText}>
          <strong>{formatNumber(chartData.signUps)}</strong>
          <span>Sign-ups today</span>
        </div>

        <span className={styles.signupNote}>Conversions</span>
      </footer>
    </section>
  );
}
