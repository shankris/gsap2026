/* src/demos/number-roll-05/Demo.jsx */
"use client";

import { useEffect, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { RotateCcw } from "lucide-react";
import styles from "./Demo.module.css";

const countTransition = {
  stiffness: 90,
  damping: 50,
};

const digitTransition = {
  stiffness: 200,
  damping: 20,
  mass: 0.4,
};

function RollingDigit({ count, place, maxValue, reduce }) {
  // Extract this digit's position from the animated number.
  const digitValue = useTransform(count, (latest) => Math.floor(Math.abs(latest) / place));

  // Each digit follows the number using its own spring.
  const springDigit = useSpring(digitValue, {
    ...digitTransition,
    ...(reduce ? { stiffness: 10000, damping: 1000 } : {}),
  });

  const y = useTransform(springDigit, (latest) => `${-latest}em`);

  // Keep enough rows available for the entire animation.
  const rowCount = Math.ceil(maxValue / place) + 12;

  return (
    <span className={styles.digitWindow}>
      <motion.span
        className={styles.digitTrack}
        style={{ y }}
      >
        {Array.from({ length: rowCount }, (_, index) => (
          <span
            className={styles.digit}
            key={index}
          >
            {index % 10}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

function SlidingNumber({ number, fromNumber = 0, padStart = true, delay = 0 }) {
  const reduce = useReducedMotion();

  const count = useMotionValue(reduce ? number : fromNumber);

  useEffect(() => {
    if (reduce) {
      count.set(number);
      return;
    }

    const controls = animate(count, number, {
      type: "spring",
      ...countTransition,
      delay,
    });

    return () => controls.stop();
  }, [count, number, reduce, delay]);

  const absoluteNumber = Math.abs(Math.trunc(number));
  const digitCount = Math.max(String(absoluteNumber).length, padStart ? String(Math.abs(Math.trunc(fromNumber))).length : 0);

  const places = Array.from({ length: digitCount }, (_, index) => 10 ** (digitCount - index - 1));

  return (
    <span
      className={styles.number}
      aria-label={String(number)}
    >
      {number < 0 && <span className={styles.symbol}>−</span>}

      {places.map((place) => (
        <RollingDigit
          key={place}
          count={count}
          place={place}
          maxValue={Math.max(Math.abs(number), Math.abs(fromNumber))}
          reduce={reduce}
        />
      ))}
    </span>
  );
}

export default function NumberRoll05() {
  const [run, setRun] = useState(0);

  return (
    <div className={styles.demo}>
      <div className={styles.playground}>
        <span className={styles.eyebrow}>SLIDING NUMBER</span>

        <div className={styles.numberDisplay}>
          <SlidingNumber
            key={run}
            number={2027}
            fromNumber={0}
            padStart
          />
        </div>

        <button
          type='button'
          className={styles.replayButton}
          onClick={() => setRun((current) => current + 1)}
        >
          <RotateCcw
            size={14}
            strokeWidth={2}
          />
          Replay
        </button>
      </div>
    </div>
  );
}
