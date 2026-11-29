/* src/demos/heart-01/Demo.jsx */
"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Heart } from "lucide-react";
import styles from "./Demo.module.css";

const PARTICLES = Array.from({ length: 36 }, (_, index) => {
  const angle = (index / 36) * Math.PI * 2;
  const radius = index % 3 === 0 ? 75 : index % 3 === 1 ? 60 : 48;

  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius,
  };
});

export default function Demo() {
  const [liked, setLiked] = useState(false);
  const [burst, setBurst] = useState(0);
  const reduceMotion = useReducedMotion();

  const handleClick = () => {
    if (!liked) {
      setBurst((previous) => previous + 1);
    }
    setLiked((previous) => !previous);
  };

  return (
    <div className={styles.demo}>
      <div className={styles.buttonWrapper}>
        <button
          type='button'
          className={styles.likeButton}
          onClick={handleClick}
          aria-label={liked ? "Unlike" : "Like"}
          aria-pressed={liked}
        >
          <motion.span
            className={styles.heartIcon}
            initial={false}
            animate={{
              scale: reduceMotion ? 1 : liked ? [1, 1.35, 1] : [1, 0.85, 1],
            }}
            transition={{
              duration: 0.4,
              times: [0, 0.4, 1],
              ease: "easeOut",
            }}
          >
            <Heart
              size={18}
              strokeWidth={2}
              className={liked ? styles.likedHeart : styles.unlikedHeart}
              fill={liked ? "currentColor" : "none"}
            />
          </motion.span>

          <span className={styles.label}>
            <AnimatePresence
              mode='wait'
              initial={false}
            >
              <motion.span
                key={liked ? "liked" : "like"}
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, filter: "blur(2px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, filter: "blur(2px)" }}
                transition={{ duration: 0.2 }}
              >
                {liked ? "Liked" : "Like"}
              </motion.span>
            </AnimatePresence>
          </span>
        </button>

        <div
          className={styles.particleLayer}
          aria-hidden='true'
        >
          <AnimatePresence>
            {burst > 0 &&
              !reduceMotion &&
              PARTICLES.map((particle, index) => (
                <motion.span
                  key={`${burst}-${index}`}
                  className={styles.particle}
                  initial={{
                    x: 0,
                    y: 0,
                    opacity: 1,
                    scale: index % 3 === 0 ? 1.2 : 0.8,
                  }}
                  animate={{
                    x: particle.x,
                    y: particle.y,
                    opacity: 0,
                    scale: 0,
                    rotate: index * 35,
                  }}
                  transition={{
                    duration: 1.2,
                    delay: index * 0.015,
                    ease: [0.23, 1, 0.32, 1],
                  }}
                />
              ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
