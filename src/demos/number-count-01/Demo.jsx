/* src/demos/number-count-01/Demo.jsx */
"use client";

import { useEffect, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { RefreshCw } from "lucide-react";
import styles from "./Demo.module.css";

function formatNumber(value, decimalPlaces, decimalSeparator, padStart) {
  const formatted = value.toFixed(decimalPlaces);

  if (decimalPlaces === 0) return formatted;

  const [integer, decimal] = formatted.split(".");
  const paddedInteger = padStart ? integer.padStart(2, "0") : integer;

  return `${paddedInteger}${decimalSeparator}${decimal}`;
}

function getRandomNumber() {
  return Math.floor(Math.random() * 1001) + 2000;
}

export default function Demo({ number, fromNumber = 0, padStart = false, decimalSeparator = ".", decimalPlaces = 0, delay = 0 }) {
  const [run, setRun] = useState(0);
  const count = useMotionValue(fromNumber);
  const [target, setTarget] = useState(() => number ?? getRandomNumber());
  const rounded = useTransform(count, (latest) => formatNumber(latest, decimalPlaces, decimalSeparator, padStart));

  useEffect(() => {
    const controls = animate(count, target, {
      duration: 2.5,
      delay,
      ease: "easeOut",
    });

    return () => controls.stop();
  }, [count, target, delay, run]);

  const replay = () => {
    count.set(fromNumber);
    setTarget(number ?? getRandomNumber());
    setRun((previous) => previous + 1);
  };

  return (
    <div className={styles.demo}>
      <motion.span className={styles.number}>{rounded}</motion.span>

      <button
        type='button'
        className={styles.replayButton}
        onClick={replay}
      >
        <RefreshCw
          size={14}
          strokeWidth={2}
        />
        <span>Replay</span>
      </button>
    </div>
  );
}
