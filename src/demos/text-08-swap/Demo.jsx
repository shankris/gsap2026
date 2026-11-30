/* src/demos/text-08-swap/Demo.jsx */
"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import styles from "./Demo.module.css";

const WORDS = ["Design", "Develop", "Deploy"];

export default function Text08Swap() {
  const [direction, setDirection] = useState("up");
  const [stagger, setStagger] = useState(0.07);
  const [duration, setDuration] = useState(2000);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % WORDS.length);
    }, duration);

    return () => window.clearInterval(timer);
  }, [duration]);

  const exitY = direction === "up" ? -1 : 1;
  const enterY = -exitY;

  return (
    <div className={styles.stage}>
      <div className={styles.demo}>
        <div className={styles.wordContainer}>
          {WORDS.map((word) => (
            <span
              className={styles.sizer}
              key={word}
            >
              {word}
            </span>
          ))}

          <span className={styles.animatedWord}>
            <AnimatePresence
              mode='popLayout'
              initial={false}
            >
              <motion.span
                key={WORDS[index]}
                className={styles.word}
                aria-live='polite'
              >
                {Array.from(WORDS[index]).map((char, charIndex) => (
                  <motion.span
                    key={`${WORDS[index]}-${charIndex}`}
                    className={styles.character}
                    initial={{ opacity: 0, y: `${enterY * 100}%` }}
                    animate={{ opacity: 1, y: "0%" }}
                    exit={{ opacity: 0, y: `${exitY * 100}%` }}
                    transition={{
                      duration: 0.4,
                      delay: charIndex * stagger,
                      ease: "easeInOut",
                    }}
                  >
                    {char}
                  </motion.span>
                ))}
              </motion.span>
            </AnimatePresence>
          </span>
        </div>
      </div>

      <div className={styles.controls}>
        <label>
          <span>Direction</span>
          <select
            value={direction}
            onChange={(e) => setDirection(e.target.value)}
          >
            <option value='up'>Up</option>
            <option value='down'>Down</option>
          </select>
        </label>

        <label>
          <span>Stagger</span>
          <select
            value={stagger}
            onChange={(e) => setStagger(Number(e.target.value))}
          >
            <option value={0}>0s</option>
            <option value={0.03}>0.03s</option>
            <option value={0.05}>0.05s</option>
            <option value={0.07}>0.07s</option>
            <option value={0.1}>0.1s</option>
            <option value={0.15}>0.15s</option>
          </select>
        </label>

        <label>
          <span>Duration</span>
          <select
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
          >
            <option value={1000}>1s</option>
            <option value={1500}>1.5s</option>
            <option value={2000}>2s</option>
            <option value={3000}>3s</option>
            <option value={4000}>4s</option>
          </select>
        </label>
      </div>
    </div>
  );
}
