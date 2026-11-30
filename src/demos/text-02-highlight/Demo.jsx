/* src/demos/text-02-highlight/Demo.jsx */
"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { RefreshCw } from "lucide-react";
import styles from "./Demo.module.css";

export default function Text02Highlight({ delay = 0 }) {
  const [run, setRun] = useState(0);

  return (
    <div className={styles.stage}>
      <motion.p
        key={`${run}-${delay}`}
        className={styles.paragraph}
      >
        Small details in motion can make{" "}
        <span className={styles.highlightText}>
          <motion.span
            key={run}
            className={styles.highlight}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{
              duration: 1.8,
              delay: 2,
              ease: [0.22, 1, 0.36, 1],
            }}
          />
          interfaces feel more thoughtful, clear, and engaging
        </span>
        for everyone who uses them each day.
      </motion.p>

      <button
        type='button'
        className={styles.replay}
        onClick={() => setRun((value) => value + 1)}
      >
        <RefreshCw
          size={14}
          strokeWidth={2}
        />
        Replay
      </button>
    </div>
  );
}
