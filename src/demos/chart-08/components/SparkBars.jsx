"use client";

// src/demos/chart-08/components/SparkBars.jsx

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import styles from "./SparkBars.module.css";

const SNAP = { type: "spring", stiffness: 700, damping: 44, mass: 0.6 };
const GROW = { type: "spring", stiffness: 320, damping: 30, mass: 0.8 };
const SWAP = { type: "spring", stiffness: 520, damping: 36, mass: 0.6 };
const LEAVE = { duration: 0.1, ease: [0.4, 0, 1, 1] };
const INSTANT = { duration: 0 };
const STAGGER = 0.022;

const plain = (value) => value.toLocaleString("en-US");

export default function SparkBars({ data, label, unit, mark, format = plain }) {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(null);
  const plotRef = useRef(null);

  const count = data.length;
  const max = data.reduce((result, point) => Math.max(result, point.value), 0);
  const total = data.reduce((sum, point) => sum + point.value, 0);
  const best = data.reduce((at, point, index) => (point.value > data[at].value ? index : at), 0);

  useEffect(() => {
    setActive((current) => (current !== null && current >= count ? null : current));
  }, [count]);

  const onPointerMove = useCallback(
    (event) => {
      const bounds = plotRef.current?.getBoundingClientRect();

      if (!bounds || count === 0) return;

      const position = (event.clientX - bounds.left) / bounds.width;
      const index = Math.floor(position * count);

      setActive(Math.min(count - 1, Math.max(0, index)));
    },
    [count],
  );

  const onKeyDown = useCallback(
    (event) => {
      if (count === 0) return;

      const current = active ?? best;
      let next = null;

      if (event.key === "ArrowRight" || event.key === "ArrowUp") {
        next = Math.min(count - 1, current + 1);
      } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
        next = Math.max(0, current - 1);
      } else if (event.key === "Home") {
        next = 0;
      } else if (event.key === "End") {
        next = count - 1;
      } else if (event.key === "Escape") {
        next = -1;
      }

      if (next === null) return;

      event.preventDefault();
      setActive(next < 0 ? null : next);
    },
    [active, best, count],
  );

  const shown = active ?? best;
  const point = active !== null ? data[active] : null;

  return (
    <div className={styles.container}>
      <section className={styles.card}>
        <div className={styles.header}>
          <span className={styles.label}>{point ? point.label : label}</span>
          {mark && <span className={styles.mark}>{mark}</span>}
        </div>

        <div className={styles.readout}>
          <span className={styles.valueSlot}>
            <AnimatePresence
              initial={false}
              mode='popLayout'
            >
              <motion.span
                key={point ? "point" : "total"}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: "0.5em", filter: "blur(4px)" }}
                animate={{ opacity: 1, y: "0em", filter: "blur(0px)" }}
                exit={
                  reduced
                    ? { opacity: 0, transition: INSTANT }
                    : {
                        opacity: 0,
                        y: "-0.5em",
                        filter: "blur(4px)",
                        transition: LEAVE,
                      }
                }
                transition={reduced ? INSTANT : SWAP}
                className={styles.value}
              >
                {format(point ? point.value : total)}
              </motion.span>
            </AnimatePresence>
          </span>

          {unit && <span className={styles.unit}>{unit}</span>}
        </div>

        <div
          ref={plotRef}
          className={styles.plot}
          role='slider'
          tabIndex={0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={Math.max(0, count - 1)}
          aria-valuenow={shown}
          aria-valuetext={count ? `${data[shown].label}: ${data[shown].value}` : ""}
          onPointerMove={onPointerMove}
          onPointerLeave={() => setActive(null)}
          onKeyDown={onKeyDown}
          onBlur={() => setActive(null)}
        >
          {data.map((item, index) => {
            const height = max > 0 ? Math.max(4, Math.round((item.value / max) * 100)) : 4;

            const isActive = active === index;
            const isDimmed = active !== null && !isActive;

            return (
              <div
                key={item.label}
                className={`${styles.barSlot} ${isActive ? styles.barSlotActive : ""}`}
              >
                {isActive && (
                  <motion.span
                    layoutId='spark-bars-active-plate'
                    className={styles.activePlate}
                    transition={reduced ? INSTANT : SNAP}
                    aria-hidden='true'
                  />
                )}

                <motion.span
                  className={`${styles.bar} ${styles[`height${height}`]} ${isDimmed ? styles.barDimmed : ""}`}
                  initial={reduced ? false : { scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={reduced ? INSTANT : { ...GROW, delay: index * STAGGER }}
                />

                {index === best && active === null && <span className={styles.best}>Best</span>}
              </div>
            );
          })}

          {max > 0 && (
            <div
              className={styles.averageLine}
              aria-hidden='true'
            >
              <span />
              <span className={styles.averageLabel}>avg {format(Math.round(total / count))}</span>
            </div>
          )}
        </div>

        <div className={styles.axis}>
          <span>{data[0]?.label}</span>
          <span>{data[data.length - 1]?.label}</span>
        </div>
      </section>
    </div>
  );
}
