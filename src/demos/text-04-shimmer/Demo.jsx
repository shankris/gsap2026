/* src/demos/text-04-shimmer/Demo.jsx */
"use client";

import { useState } from "react";
import { motion } from "motion/react";
import styles from "./Demo.module.css";

export default function Text04Shimmer() {
  const [wave, setWave] = useState(false);
  const [duration, setDuration] = useState(3);
  const [run, setRun] = useState(0);

  return (
    <div className={styles.stage}>
      <div className={styles.demo}>
        <motion.span
          key={`${run}-${wave}-${duration}`}
          className={`${styles.text} ${wave ? styles.wave : ""}`}
          initial={{ backgroundPosition: "150% center" }}
          animate={{ backgroundPosition: "-165% center" }}
          transition={{
            duration,
            ease: "linear",
          }}
        >
          Shimmering Text
        </motion.span>
      </div>

      <div className={styles.controls}>
        <label className={styles.toggle}>
          <input
            type='checkbox'
            checked={wave}
            onChange={(event) => setWave(event.target.checked)}
          />
          <span className={styles.switch} />
          Wave
        </label>

        <label className={styles.duration}>
          <span>Duration</span>
          <select
            value={duration}
            onChange={(event) => setDuration(Number(event.target.value))}
            className={styles.durationSelect}
          >
            <option value={0.5}>0.5s</option>
            <option value={1}>1s</option>
            <option value={1.5}>1.5s</option>
            <option value={2}>2s</option>
            <option value={3}>3s</option>
          </select>
        </label>

        <button
          type='button'
          className={styles.replay}
          onClick={() => setRun((value) => value + 1)}
        >
          Replay
        </button>
      </div>
    </div>
  );
}
