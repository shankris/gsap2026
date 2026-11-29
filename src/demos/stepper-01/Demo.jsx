/* src/demos/stepper-01/Demo.jsx */
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Minus } from "lucide-react";
import styles from "./Demo.module.css";

export default function Demo() {
  const [count, setCount] = useState(0);
  const [direction, setDirection] = useState(1);

  const increment = () => {
    setDirection(1);
    setCount((prev) => prev + 1);
  };

  const decrement = () => {
    setDirection(-1);
    setCount((prev) => (prev > 0 ? prev - 1 : 0));
  };

  return (
    <div className={styles.demo}>
      <div className={styles.stepper}>
        {/* Minus Button */}
        <motion.button
          type='button'
          onClick={decrement}
          whileHover={{ backgroundColor: "#d1d6dc" }}
          whileTap={{ scale: 0.95 }}
          className={styles.button}
          aria-label='Decrease count'
        >
          <Minus
            size={18}
            strokeWidth={1.5}
          />
        </motion.button>

        {/* Animated Number */}
        <div
          className={styles.countDisplay}
          aria-live='polite'
        >
          <AnimatePresence
            mode='popLayout'
            initial={false}
            custom={direction}
          >
            <motion.p
              key={count}
              custom={direction}
              initial={{
                y: direction > 0 ? "100%" : "-100%",
                opacity: 0,
              }}
              animate={{
                y: "0%",
                opacity: 1,
              }}
              exit={{
                y: direction > 0 ? "-100%" : "100%",
                opacity: 0,
              }}
              transition={{
                type: "spring",
                stiffness: 400,
                damping: 30,
              }}
              className={styles.count}
            >
              {count}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Plus Button */}
        <motion.button
          type='button'
          onClick={increment}
          whileHover={{ backgroundColor: "#d1d6dc" }}
          whileTap={{ scale: 0.95 }}
          className={styles.button}
          aria-label='Increase count'
        >
          <Plus
            size={18}
            strokeWidth={1.5}
          />
        </motion.button>
      </div>
    </div>
  );
}
