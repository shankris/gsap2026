/* src/demos/button-07-ani/Demo.jsx */
"use client";

import { motion, useReducedMotion } from "motion/react";
import styles from "./Demo.module.css";

export default function Button07Ani({ delay = 0.3, fillHeight = 3, tapScale = 0.97 } = {}) {
  const reduceMotion = useReducedMotion();

  return (
    <div className={styles.demo}>
      <motion.button
        type='button'
        className={styles.liquidButton}
        whileHover='hover'
        whileTap={{ scale: tapScale }}
        initial='initial'
      >
        <motion.span
          className={styles.fill}
          variants={{
            initial: { y: "100%" },
            hover: { y: 0 },
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.65,
            delay: reduceMotion ? 0 : delay,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{ bottom: -fillHeight }}
        />

        <span className={styles.buttonText}>Liquid Button</span>
      </motion.button>
    </div>
  );
}
