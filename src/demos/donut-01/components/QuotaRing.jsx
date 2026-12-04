"use client";

// src/demos/donut-01/components/QuotaRing.jsx

import { useEffect, useRef } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useSpring, useTransform } from "motion/react";
import styles from "./QuotaRing.module.css";

const SWEEP = { stiffness: 140, damping: 16, mass: 1 };
const COUNT = { stiffness: 120, damping: 24, mass: 1 };

const RADIUS = 42;
const LENGTH = 2 * Math.PI * RADIUS;
const GAP = 0.25;
const ARC = LENGTH * (1 - GAP);
const TURN = 2 * Math.PI * (1 - GAP);

const round = (value) => Math.round(value * 100) / 100;
const TICKS = Array.from({ length: 28 }, (_, index) => (index / 27) * TURN);

const plain = (value) => value.toLocaleString("en-US");

const WORD = {
  good: "Plenty left",
  warn: "Running low",
  over: "Almost out",
};

export default function QuotaRing({ value, max, warnAt = 0.7, overAt = 0.9, label, unit, format = plain, className = "" }) {
  const reduced = useReducedMotion();
  const figure = useRef(null);

  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;

  const percent = Math.round(ratio * 100);
  const left = Math.max(0, max - value);

  const tone = ratio >= overAt ? "over" : ratio >= warnAt ? "warn" : "good";

  const sweep = useSpring(0, SWEEP);
  const count = useSpring(0, COUNT);

  const offset = useTransform(sweep, (share) => ARC * (1 - Math.min(1.04, Math.max(0, share))));

  const knobX = useTransform(sweep, (share) => 50 + RADIUS * Math.cos(Math.max(0, share) * TURN));

  const knobY = useTransform(sweep, (share) => 50 + RADIUS * Math.sin(Math.max(0, share) * TURN));

  useEffect(() => {
    if (reduced) {
      sweep.jump(ratio);
      count.jump(percent);
      return;
    }

    sweep.set(ratio);
    count.set(percent);
  }, [ratio, percent, reduced, sweep, count]);

  useMotionValueEvent(count, "change", (latest) => {
    if (figure.current) {
      figure.current.textContent = String(Math.round(latest));
    }
  });

  return (
    <div className={`${styles.root} ${className}`}>
      <div
        className={styles.dial}
        role='meter'
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={`${format(value)} of ${format(max)}${unit ? ` ${unit}` : ""}, ${percent} percent`}
      >
        <svg
          viewBox='0 0 100 100'
          className={styles.svg}
          aria-hidden='true'
        >
          {/* Outer track */}
          <circle
            cx='50'
            cy='50'
            r={RADIUS}
            fill='none'
            strokeWidth='9'
            strokeLinecap='round'
            strokeDasharray={`${ARC} ${LENGTH}`}
            transform='translate(-0.45 0.45)'
            className={styles.outerTrack}
          />

          {/* Main background track */}
          <circle
            cx='50'
            cy='50'
            r={RADIUS}
            fill='none'
            strokeWidth='9'
            strokeLinecap='round'
            strokeDasharray={`${ARC} ${LENGTH}`}
            className={styles.mainTrack}
          />

          {/* Inner track */}
          <circle
            cx='50'
            cy='50'
            r={RADIUS}
            fill='none'
            strokeWidth='7.6'
            strokeLinecap='round'
            strokeDasharray={`${ARC} ${LENGTH}`}
            className={styles.innerTrack}
          />

          {/* Main animated arc */}
          <motion.circle
            cx='50'
            cy='50'
            r={RADIUS}
            fill='none'
            strokeWidth='9'
            strokeLinecap='round'
            strokeDasharray={`${ARC} ${LENGTH}`}
            style={{ strokeDashoffset: offset }}
            className={`${styles.arc} ${styles[tone]}`}
          />

          {/* Arc shadow */}
          <motion.circle
            cx='50'
            cy='50'
            r={RADIUS}
            fill='none'
            strokeWidth='6.4'
            strokeLinecap='round'
            strokeDasharray={`${ARC} ${LENGTH}`}
            style={{ strokeDashoffset: offset }}
            className={styles.arcShadow}
          />

          {/* Highlight edge */}
          <motion.circle
            cx='50'
            cy='50'
            r={RADIUS}
            fill='none'
            strokeWidth='5'
            strokeLinecap='round'
            strokeDasharray={`${ARC} ${LENGTH}`}
            transform='translate(0.75 -0.75)'
            style={{ strokeDashoffset: offset }}
            className={`${styles.arc} ${styles[tone]}`}
          />

          {/* Fine highlight */}
          <motion.circle
            cx='50'
            cy='50'
            r={RADIUS}
            fill='none'
            strokeWidth='1.3'
            strokeLinecap='round'
            strokeDasharray={`${ARC} ${LENGTH}`}
            transform='translate(1.55 -1.55)'
            style={{ strokeDashoffset: offset }}
            className={styles.arcHighlight}
          />

          {/* Tick marks */}
          {TICKS.map((angle, index) => {
            const major = index % 9 === 0;
            const active = angle <= ratio * TURN + 0.001;

            return (
              <line
                key={index}
                x1={round(50 + (major ? 30.5 : 32) * Math.cos(angle))}
                y1={round(50 + (major ? 30.5 : 32) * Math.sin(angle))}
                x2={round(50 + 34.5 * Math.cos(angle))}
                y2={round(50 + 34.5 * Math.sin(angle))}
                strokeWidth='0.9'
                strokeLinecap='round'
                className={active ? `${styles.tickActive} ${styles[tone]}` : styles.tick}
              />
            );
          })}

          {/* Moving endpoint */}
          <motion.circle
            cx={knobX}
            cy={knobY}
            r='3.1'
            className={styles.knobShadow}
          />

          <motion.circle
            cx={knobX}
            cy={knobY}
            r='2.5'
            className={styles.knob}
          />
        </svg>

        <span className={styles.center}>
          <span className={styles.percentage}>
            <span
              ref={figure}
              className={styles.percentNumber}
            >
              {percent}
            </span>
            <span className={styles.percentSymbol}>%</span>
          </span>
        </span>
      </div>

      <div className={styles.details}>
        <div className={styles.label}>{label}</div>

        <div className={styles.totals}>
          {format(value)} of {format(max)}
          {unit ? ` ${unit}` : ""}
        </div>

        <div className={`${styles.status} ${styles[tone]}`}>
          {WORD[tone]} · {format(left)} left
        </div>
      </div>
    </div>
  );
}
