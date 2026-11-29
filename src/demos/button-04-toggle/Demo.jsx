/* src/demos/button-04-toggle/Demo.jsx */
"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Bookmark } from "lucide-react";
import styles from "./Demo.module.css";

export default function Button04Toggle() {
  const [pressed, setPressed] = useState(false);
  const reduceMotion = useReducedMotion();

  return (
    <main className={styles.demo}>
      <div className={styles.content}>
        <span className={styles.eyebrow}>INTERACTIVE COMPONENT</span>

        <h2>Bookmark Toggle</h2>

        <p className={styles.description}>Save your favorite items with a simple toggle.</p>

        <button
          type='button'
          className={`${styles.toggle} ${pressed ? styles.active : ""}`}
          aria-label={pressed ? "Remove bookmark" : "Add bookmark"}
          aria-pressed={pressed}
          onClick={() => setPressed((value) => !value)}
        >
          <motion.span
            className={styles.icon}
            initial={false}
            animate={{
              scale: reduceMotion ? 1 : pressed ? [1, 1.2, 1] : [1, 0.9, 1],
            }}
            transition={{
              duration: 0.35,
              times: [0, 0.4, 1],
              ease: "easeOut",
            }}
          >
            <Bookmark
              size={16}
              strokeWidth={2}
              fill={pressed ? "currentColor" : "none"}
            />
          </motion.span>

          <span>Bookmark</span>
        </button>

        <div className={styles.state}>
          <span
            className={styles.stateDot}
            data-active={pressed}
          />
          <span>{pressed ? "Bookmarked" : "Not bookmarked"}</span>
        </div>
      </div>
    </main>
  );
}
