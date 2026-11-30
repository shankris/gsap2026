/* src/demos/text-03-split/Demo.jsx */
"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { RefreshCw } from "lucide-react";
import styles from "./Demo.module.css";

const animations = {
  default: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.45, ease: "easeOut" },
  },
  vibe: {
    initial: { y: 50, scale: 0.5, opacity: 0, x: 50, rotate: 90 },
    animate: { y: 0, scale: 1, opacity: 1, x: 0, rotate: 0 },
    transition: { duration: 0.5, ease: "easeOut" },
  },
  writing: {
    initial: { y: 10, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    transition: { type: "spring", bounce: 0, duration: 1.2 },
  },
};

const lineText = ["Introducing Splitting Text component", "Made with Motion. Highly customizable and easy to use."];

const wordText = "Splitting Text";
const charText = "Splitting Text";

export default function Text03Split() {
  const [run, setRun] = useState(0);
  const [type, setType] = useState("chars");
  const [animation, setAnimation] = useState("default");

  const content = type === "lines" ? lineText : type === "words" ? wordText.split(" ") : [...charText];

  const settings = animations[animation];

  return (
    <div className={styles.stage}>
      <div className={styles.controls}>
        <div className={styles.controlGroup}>
          {["chars", "words", "lines"].map((item) => (
            <button
              key={item}
              type='button'
              className={type === item ? styles.active : ""}
              onClick={() => setType(item)}
            >
              {item === "chars" ? "Characters" : item === "words" ? "Words" : "Lines"}
            </button>
          ))}
        </div>

        <div className={styles.controlGroup}>
          {["default", "vibe", "writing"].map((item) => (
            <button
              key={item}
              type='button'
              className={animation === item ? styles.active : ""}
              onClick={() => setAnimation(item)}
            >
              {item.charAt(0).toUpperCase() + item.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.demo}>
        <div className={`${styles.text} ${type === "lines" ? styles.lines : ""}`}>
          {content.map((item, index) => (
            <motion.span
              key={`${run}-${type}-${animation}-${index}`}
              initial={settings.initial}
              animate={settings.animate}
              transition={{
                ...settings.transition,
                delay: index * (type === "chars" ? 0.035 : 0.12),
              }}
            >
              {item}
              {type === "words" && index < content.length - 1 ? "\u00a0" : ""}
            </motion.span>
          ))}
        </div>
      </div>

      <button
        type='button'
        className={styles.replay}
        onClick={() => setRun((value) => value + 1)}
      >
        <RefreshCw size={14} />
        Replay
      </button>
    </div>
  );
}
