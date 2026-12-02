/* src/demos/users-05/Demo.jsx */
"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import PEOPLE from "./users-05.json";
import styles from "./Demo.module.css";

const MAX_VISIBLE = 4;

export default function Users05() {
  const [activeIndex, setActiveIndex] = useState(null);
  const shouldReduceMotion = useReducedMotion();

  const visiblePeople = PEOPLE.slice(0, MAX_VISIBLE);
  const remainingCount = Math.max(0, PEOPLE.length - MAX_VISIBLE);

  const handleActivate = (index) => {
    setActiveIndex(index);
  };

  const handleDeactivate = () => {
    setActiveIndex(null);
  };

  return (
    <div className={styles.demo}>
      <div className={styles.stack}>
        {visiblePeople.map((person, index) => {
          const isActive = activeIndex === index;
          const tooltipId = `users-05-tooltip-${index}`;

          return (
            <motion.div
              key={person.alt}
              className={`${styles.avatarItem} ${isActive ? styles.avatarItemActive : ""}`}
              animate={{
                y: isActive && !shouldReduceMotion ? -7 : 0,
                scale: isActive && !shouldReduceMotion ? 1.12 : 1,
              }}
              transition={{
                type: "spring",
                stiffness: 380,
                damping: 22,
              }}
              onMouseEnter={() => handleActivate(index)}
              onMouseLeave={handleDeactivate}
            >
              <motion.button
                type='button'
                className={styles.avatarButton}
                aria-label={`${person.alt}, ${person.designation}`}
                aria-describedby={isActive ? tooltipId : undefined}
                onFocus={() => handleActivate(index)}
                onBlur={handleDeactivate}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
              >
                <img
                  src={person.src}
                  alt={person.alt}
                  className={styles.avatarImage}
                  loading='lazy'
                />
              </motion.button>

              <AnimatePresence>
                {isActive && (
                  <div className={styles.tooltipPosition}>
                    <motion.div
                      id={tooltipId}
                      className={styles.tooltip}
                      role='tooltip'
                      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.94 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 5, scale: 0.96 }}
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 26,
                      }}
                    >
                      <span className={styles.tooltipName}>{person.alt}</span>
                      <span className={styles.tooltipDesignation}>{person.designation}</span>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}

        {remainingCount > 0 && (
          <div
            className={styles.moreCount}
            aria-label={`${remainingCount} more people`}
          >
            +{remainingCount}
          </div>
        )}
      </div>
    </div>
  );
}
