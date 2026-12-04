"use client";

// src/demos/chart-05/components/SegmentMeter.jsx

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useSpring } from "motion/react";
import styles from "./SegmentMeter.module.css";

const STEP = 16;
const COUNT = { stiffness: 150, damping: 24, mass: 1 };

const formatNumber = (value) => value.toLocaleString("en-US");

const getTone = (share, warnAt, overAt) => {
  if (share > overAt) return "over";
  if (share > warnAt) return "warn";
  return "good";
};

function Figure({ value, format, still }) {
  const node = useRef(null);
  const spring = useSpring(value, COUNT);

  useEffect(() => {
    if (still) {
      spring.jump(value);
    } else {
      spring.set(value);
    }
  }, [value, still, spring]);

  useMotionValueEvent(spring, "change", (latest) => {
    if (node.current) {
      node.current.textContent = format(Math.round(latest));
    }
  });

  return <span ref={node}>{format(value)}</span>;
}

export default function SegmentMeter({ value, max = 100, segments = 28, warnAt = 0.7, overAt = 0.9, label, unit, format = formatNumber, className = "" }) {
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const last = useRef(0);

  const safeMax = max > 0 ? max : 0;
  const ratio = safeMax > 0 ? Math.min(1, Math.max(0, value / safeMax)) : 0;
  const filled = Math.round(ratio * segments);
  const tone = getTone(ratio, warnAt, overAt);

  const tones = Array.from({ length: segments }, (_, index) => getTone((index + 1) / segments, warnAt, overAt));

  const shown = mounted ? filled : 0;
  const previous = last.current;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    last.current = shown;
  }, [shown]);

  const markers = [
    { at: warnAt, tone: "warn", label: `${Math.round(warnAt * 100)}%` },
    { at: overAt, tone: "over", label: `${Math.round(overAt * 100)}%` },
  ];

  return (
    <div className={`${styles.meter} ${className}`}>
      <div className={styles.header}>
        <span className={styles.label}>{label}</span>

        <span className={styles.total}>
          <strong className={styles[tone]}>
            <Figure
              value={value}
              format={format}
              still={Boolean(reduced)}
            />
          </strong>
          <span className={styles.separator}>/</span>
          <span>{format(max)}</span>
          {unit && <span>{unit}</span>}
        </span>
      </div>

      <div
        className={styles.track}
        role='meter'
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.min(max, Math.max(0, value))}
        aria-valuetext={`${format(value)} of ${format(max)}${unit ? ` ${unit}` : ""}, ${Math.round(ratio * 100)} percent`}
      >
        {tones.map((segmentTone, index) => {
          const on = index < shown;
          const distance = on ? index - previous : previous - 1 - index;
          const delay = reduced ? 0 : Math.max(0, distance) * STEP;

          return (
            <span
              className={styles.segment}
              key={index}
              aria-hidden='true'
            >
              <motion.span
                className={`${styles.fill} ${styles[segmentTone]}`}
                initial={false}
                animate={{
                  scaleY: on ? 1 : 0.2,
                  opacity: on ? 1 : 0,
                }}
                transition={{
                  duration: reduced ? 0 : 0.3,
                  delay: delay / 1000,
                  ease: [0.34, 1.56, 0.64, 1],
                }}
              />
            </span>
          );
        })}
      </div>

      <div
        className={styles.markers}
        aria-hidden='true'
      >
        {Array.from({ length: segments }, (_, index) => {
          const marker = markers.find((item) => Math.round(item.at * segments) - 1 === index);

          return (
            <span
              className={styles.markerCell}
              key={index}
            >
              {marker && (
                <span className={`${styles.marker} ${ratio >= marker.at ? styles[`marker${marker.tone}`] : ""}`}>
                  <span className={styles.markerLine} />
                  <span>{marker.label}</span>
                </span>
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
}
