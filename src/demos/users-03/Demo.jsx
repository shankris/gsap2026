/* src/demos/users-03/Demo.jsx */
"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import participants from "./data.json";
import styles from "./Demo.module.css";

const smoothTransition = {
  type: "spring",
  stiffness: 140,
  damping: 26,
  mass: 1.4,
};

function ChevronIcon({ isExpanded }) {
  return (
    <motion.div
      className={styles.chevron}
      animate={{ rotate: isExpanded ? 180 : 0 }}
      transition={smoothTransition}
    >
      <svg
        width='20'
        height='20'
        viewBox='0 0 24 24'
        fill='none'
        xmlns='http://www.w3.org/2000/svg'
      >
        <path
          d='M5 9L12 16L19 9'
          stroke='currentColor'
          strokeWidth='2.5'
          strokeLinecap='round'
          strokeLinejoin='round'
        />
      </svg>
    </motion.div>
  );
}

function Avatar({ person, layoutId }) {
  return (
    <motion.div
      layoutId={layoutId}
      transition={smoothTransition}
      className={`${styles.avatar} ${person.hasRing ? styles.highlightRing : ""}`}
    >
      <img
        src={person.avatar}
        alt={person.name}
      />
    </motion.div>
  );
}

export default function Demo() {
  const [isExpanded, setIsExpanded] = useState(false);
  const containerRef = useRef(null);

  const firstFour = participants.slice(0, 4);
  const remainingParticipants = participants.slice(4);

  useEffect(() => {
    if (!isExpanded) return;

    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsExpanded(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsExpanded(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isExpanded]);

  return (
    <div className={styles.demo}>
      <div className={styles.cardStage}>
        <motion.div
          ref={containerRef}
          // layout
          initial={false}
          animate={{ height: isExpanded ? 208 : 48 }}
          transition={smoothTransition}
          className={styles.card}
          onClick={() => setIsExpanded((previous) => !previous)}
        >
          <AnimatePresence
            mode='wait'
            initial={false}
          >
            {!isExpanded ? (
              <motion.div
                key='collapsed'
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className={styles.collapsed}
              >
                <div className={styles.avatarStack}>
                  {firstFour.map((person) => (
                    <Avatar
                      key={person.id}
                      person={person}
                      layoutId={`large-stack-avatar-${person.id}`}
                    />
                  ))}

                  <motion.div
                    className={styles.moreCount}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={smoothTransition}
                  >
                    +{remainingParticipants.length}
                  </motion.div>
                </div>

                <motion.div
                  layoutId='large-stack-chevron'
                  transition={smoothTransition}
                >
                  <ChevronIcon isExpanded={false} />
                </motion.div>
              </motion.div>
            ) : (
              <motion.div
                key='expanded'
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
                className={styles.expanded}
              >
                <div className={styles.header}>
                  <span className={styles.title}>Voted for Pizza</span>

                  <motion.div
                    layoutId='large-stack-chevron'
                    transition={smoothTransition}
                  >
                    <ChevronIcon isExpanded />
                  </motion.div>
                </div>

                <div className={styles.participantGrid}>
                  {participants.map((person, index) => {
                    const isBottomRow = index >= 4;

                    return (
                      <motion.div
                        key={person.id}
                        initial={{
                          opacity: 0,
                          y: isBottomRow ? 55 : 10,
                        }}
                        animate={{
                          opacity: 1,
                          y: 0,
                        }}
                        transition={{
                          duration: isBottomRow ? 0.65 : 0.45,
                          ease: [0.22, 1, 0.36, 1],
                          delay: isBottomRow ? 0.25 + (index - 4) * 0.15 : 0.07,
                        }}
                        className={styles.participant}
                      >
                        <Avatar
                          person={person}
                          layoutId={index < 4 ? `large-stack-avatar-${person.id}` : undefined}
                        />

                        <span>{person.name}</span>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
