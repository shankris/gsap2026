/* src/demos/text-05-rotate/Demo.jsx */
"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import styles from "./Demo.module.css";

const words = ["Rotating", "Text", "Demo"];

export default function Text05Rotate() {
  const [index, setIndex] = useState(0);
  const [delay, setDelay] = useState(0);
  const [y, setY] = useState(-50);
  const [duration, setDuration] = useState(2000);
  const [align, setAlign] = useState("none");

  const firstChange = useRef(true);

  useEffect(() => {
    const wait = firstChange.current ? delay : duration;

    const timer = window.setTimeout(() => {
      firstChange.current = false;
      setIndex((current) => (current + 1) % words.length);
    }, wait);

    return () => window.clearTimeout(timer);
  }, [index, delay, duration]);

  const alignmentClass = {
    none: styles.alignNone,
    start: styles.alignStart,
    center: styles.alignCenter,
    end: styles.alignEnd,
  }[align];

  return (
    <div className={styles.stage}>
      <div className={styles.demo}>
        <div className={`${styles.rotatingContainer} ${alignmentClass}`}>
          <AnimatePresence
            mode='wait'
            initial={false}
          >
            <motion.span
              key={words[index]}
              className={styles.word}
              initial={{ opacity: 0, y: -y }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y }}
              transition={{
                duration: 0.3,
                ease: "easeOut",
              }}
            >
              {words[index]}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      <div className={styles.controls}>
        <label>
          <span>Delay</span>
          <select
            value={delay}
            onChange={(e) => {
              firstChange.current = true;
              setDelay(Number(e.target.value));
            }}
          >
            <option value={0}>0s</option>
            <option value={500}>0.5s</option>
            <option value={1000}>1s</option>
            <option value={2000}>2s</option>
          </select>
        </label>

        <label>
          <span>Direction</span>
          <select
            value={y}
            onChange={(e) => setY(Number(e.target.value))}
          >
            <option value={-50}>Up</option>
            <option value={50}>Down</option>
          </select>
        </label>

        <label>
          <span>Duration</span>
          <select
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
          >
            <option value={500}>0.5s</option>
            <option value={1000}>1s</option>
            <option value={1500}>1.5s</option>
            <option value={2000}>2s</option>
            <option value={3000}>3s</option>
          </select>
        </label>

        <label>
          <span>Align</span>
          <select
            value={align}
            onChange={(e) => setAlign(e.target.value)}
          >
            <option value='none'>None</option>
            <option value='start'>Start</option>
            <option value='center'>Center</option>
            <option value='end'>End</option>
          </select>
        </label>
      </div>
    </div>
  );
}
