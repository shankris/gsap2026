/* src/demos/switch-01/Demo.jsx */
"use client";

import { useState } from "react";
import { motion } from "motion/react";
import styles from "./Demo.module.css";

export default function Switch01() {
  const [enabled, setEnabled] = useState(false);

  return (
    <div className={styles.demo}>
      <div className={styles.field}>
        <button
          type='button'
          role='switch'
          aria-checked={enabled}
          aria-labelledby='airplane-mode-label'
          className={styles.switch}
          data-checked={enabled}
          onClick={() => setEnabled((current) => !current)}
        >
          <motion.span
            className={styles.thumb}
            animate={{
              x: enabled ? 14 : 0,
            }}
            transition={{
              type: "spring",
              stiffness: 600,
              damping: 35,
            }}
          />
        </button>

        <label
          id='airplane-mode-label'
          className={styles.label}
          onClick={() => setEnabled((current) => !current)}
        >
          <span className={styles.labelTitle}>Show active users only</span>
          <span className={styles.labelDescription}>Users who logged in the last 30 days</span>
        </label>
      </div>
    </div>
  );
}
