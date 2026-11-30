/* src/demos/text-07-split/Demo.jsx */
"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { RefreshCw } from "lucide-react";
import styles from "./Demo.module.css";

const ANIMATIONS = {
  default: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.4, ease: "easeOut" },
  },
  vibe: {
    initial: {
      y: 50,
      scale: 0.5,
      opacity: 0,
      x: 50,
      rotate: 90,
    },
    animate: {
      y: 0,
      scale: 1,
      opacity: 1,
      x: 0,
      rotate: 0,
    },
    transition: { duration: 0.5, ease: "easeOut" },
  },
  writing: {
    initial: { y: 10, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    transition: {
      type: "spring",
      bounce: 0,
      duration: 2,
    },
  },
};

const text = "Splitting Text";

const lines = ["Introducing Splitting Text component", "Made with Motion. Highly customizable and easy to use."];

export default function Text07Split() {
  const [type, setType] = useState("chars");
  const [delay, setDelay] = useState(0.04);
  const [animation, setAnimation] = useState("default");
  const [run, setRun] = useState(0);

  const settings = ANIMATIONS[animation];

  const renderParts = (content, lineIndex = 0) => {
    const parts = type === "chars" ? Array.from(content) : content.split(" ");

    return parts.map((part, index) => (
      <motion.span
        key={`${lineIndex}-${index}`}
        className={type === "words" ? styles.word : styles.part}
        initial={settings.initial}
        animate={settings.animate}
        transition={{
          ...settings.transition,
          delay: delay * (lineIndex * 10 + index),
        }}
      >
        {part === " " ? "\u00A0" : part}
        {type === "words" && index < parts.length - 1 ? "\u00A0" : ""}
      </motion.span>
    ));
  };

  return (
    <div className={styles.stage}>
      <div
        className={styles.demo}
        key={`${run}-${type}-${animation}-${delay}`}
      >
        {type === "lines" ? (
          <div className={styles.lines}>
            {lines.map((line, index) => (
              <div
                className={styles.line}
                key={index}
              >
                {renderParts(line, index)}
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.singleLine}>{renderParts(text)}</div>
        )}
      </div>

      <div className={styles.controls}>
        <label>
          <span>Split</span>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value='chars'>Characters</option>
            <option value='words'>Words</option>
            <option value='lines'>Lines</option>
          </select>
        </label>

        <label>
          <span>Animation</span>
          <select
            value={animation}
            onChange={(e) => setAnimation(e.target.value)}
          >
            <option value='default'>Default</option>
            <option value='vibe'>Vibe</option>
            <option value='writing'>Writing</option>
          </select>
        </label>

        <label>
          <span>Delay</span>
          <select
            value={delay}
            onChange={(e) => setDelay(Number(e.target.value))}
          >
            <option value={0}>0s</option>
            <option value={0.02}>0.02s</option>
            <option value={0.04}>0.04s</option>
            <option value={0.08}>0.08s</option>
            <option value={0.12}>0.12s</option>
          </select>
        </label>

        <button
          type='button'
          className={styles.replay}
          onClick={() => setRun((current) => current + 1)}
        >
          <RefreshCw
            size={14}
            strokeWidth={2}
          />
          Replay
        </button>
      </div>
    </div>
  );
}
