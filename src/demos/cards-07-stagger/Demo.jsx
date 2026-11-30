/* src/demos/cards-07-stagger/Demo.jsx */
"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Repeat } from "lucide-react";
import styles from "./Demo.module.css";

const ITEMS = ["Design", "Build", "Ship"];

export default function Cards07Stagger({ delay = 0, blur = true, slide = true, fade = true, zoom = true }) {
  const [key, setKey] = useState(0);
  const reduceMotion = useReducedMotion();

  return (
    <div className={styles.stage}>
      <div
        key={`${key}-${delay}-${blur}-${slide}-${fade}-${zoom}`}
        className={styles.cards}
      >
        {ITEMS.map((item, index) => (
          <motion.div
            key={item}
            className={styles.card}
            initial={{
              opacity: fade ? 0 : 1,
              filter: blur ? "blur(10px)" : "blur(0px)",
              y: slide && !reduceMotion ? 100 : 0,
              scale: zoom && !reduceMotion ? 0.5 : 1,
            }}
            animate={{
              opacity: 1,
              filter: "blur(0px)",
              y: 0,
              scale: 1,
            }}
            transition={{
              type: "spring",
              stiffness: 200,
              damping: 20,
              delay: delay + index * 0.1,
            }}
          >
            {item}
          </motion.div>
        ))}
      </div>

      <button
        type='button'
        className={styles.replay}
        onClick={() => setKey((current) => current + 1)}
      >
        <Repeat
          size={15}
          strokeWidth={2}
        />
        Replay
      </button>
    </div>
  );
}
