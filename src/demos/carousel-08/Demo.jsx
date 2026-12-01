/* src/demos/carousel-08/Demo.jsx */
"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./Demo.module.css";

const on = (value) => String(value) === "true";

export default function Carousel08({ scale = 0.8, visible = 3, loop = true, dots = true, counter = true }) {
  const shown = Math.max(1, Number(visible));
  const itemCount = Math.max(5, 2 * Math.floor(shown / 2) + 3);
  const scaleValue = Number(scale);
  const looping = on(loop);
  const showDots = on(dots);
  const showCounter = on(counter);

  const [active, setActive] = useState(0);

  const goTo = (index) => {
    if (looping) {
      setActive((index + itemCount) % itemCount);
    } else {
      setActive(Math.max(0, Math.min(itemCount - 1, index)));
    }
  };

  const previous = () => goTo(active - 1);
  const next = () => goTo(active + 1);

  const getDistance = (index) => {
    let distance = index - active;

    if (looping) {
      if (distance > itemCount / 2) distance -= itemCount;
      if (distance < -itemCount / 2) distance += itemCount;
    }

    return distance;
  };

  const positions = Array.from({ length: Math.min(shown, itemCount) }, (_, index) => index - Math.floor(Math.min(shown, itemCount) / 2));

  return (
    <div className={styles.stage}>
      <div className={styles.carousel}>
        <div className={styles.viewport}>
          {positions.map((position) => {
            const index = (active + position + itemCount) % itemCount;
            const distance = getDistance(index);
            const isVisible = Math.abs(distance) <= Math.floor(shown / 2);

            if (!isVisible) return null;

            return (
              <motion.div
                key={index}
                className={styles.slide}
                animate={{
                  x: `${distance * 100}%`,
                  scale: Math.pow(scaleValue, Math.abs(distance)),
                  opacity: 1,
                }}
                transition={{
                  duration: 0.45,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{
                  zIndex: 10 - Math.abs(distance),
                  pointerEvents: distance === 0 ? "auto" : "none",
                }}
              >
                <div className={styles.card}>
                  <span>{index + 1}</span>
                </div>
              </motion.div>
            );
          })}
        </div>

        <button
          type='button'
          className={`${styles.arrow} ${styles.previous}`}
          onClick={previous}
          disabled={!looping && active === 0}
          aria-label='Previous slide'
        >
          <ChevronLeft
            size={18}
            strokeWidth={2}
          />
        </button>

        <button
          type='button'
          className={`${styles.arrow} ${styles.next}`}
          onClick={next}
          disabled={!looping && active === itemCount - 1}
          aria-label='Next slide'
        >
          <ChevronRight
            size={18}
            strokeWidth={2}
          />
        </button>

        {(showDots || showCounter) && (
          <div className={styles.footer}>
            {showDots && (
              <div className={styles.dots}>
                {Array.from({ length: itemCount }, (_, index) => (
                  <button
                    key={index}
                    type='button'
                    className={`${styles.dot} ${active === index ? styles.activeDot : ""}`}
                    onClick={() => goTo(index)}
                    aria-label={`Go to slide ${index + 1}`}
                    aria-current={active === index ? "true" : undefined}
                  />
                ))}
              </div>
            )}

            {showCounter && (
              <span className={styles.counter}>
                {active + 1} / {itemCount}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
