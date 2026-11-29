/* src/demos/users-04/Demo.jsx */
"use client";

import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import styles from "./Demo.module.css";

const PEOPLE = [
  { name: "Skyleen", initials: "SK", color: "rose" },
  { name: "Shadcn", initials: "CN", color: "amber" },
  { name: "Adam Wathan", initials: "AW", color: "emerald" },
  { name: "Guillermo Rauch", initials: "GR", color: "sky" },
  { name: "Jhey", initials: "JH", color: "violet" },
  { name: "David Haz", initials: "DH", color: "fuchsia" },
];

export default function Demo() {
  const [activePerson, setActivePerson] = useState(null);

  return (
    <div className={styles.demo}>
      <LayoutGroup id='avatar-group'>
        <div className={styles.avatarGroup}>
          {PEOPLE.map((person, index) => {
            const isActive = activePerson === person.name;

            return (
              <motion.div
                key={person.name}
                className={`${styles.avatarWrapper} ${styles[person.color]}`}
                animate={{
                  y: isActive ? -10 : 0,
                }}
                transition={{
                  type: "spring",
                  stiffness: 400,
                  damping: 25,
                }}
                onHoverStart={() => setActivePerson(person.name)}
                onHoverEnd={() => setActivePerson(null)}
                onFocus={() => setActivePerson(person.name)}
                onBlur={() => setActivePerson(null)}
                style={{ zIndex: isActive ? 20 : index + 1 }}
              >
                <div
                  className={styles.avatar}
                  role='img'
                  aria-label={person.name}
                  tabIndex={0}
                >
                  {person.initials}
                </div>

                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      layoutId='avatar-tooltip'
                      className={styles.tooltip}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 30,
                        opacity: { duration: 0.15 },
                      }}
                    >
                      <motion.p layout='position'>{person.name}</motion.p>

                      <div className={styles.tooltipArrow} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </LayoutGroup>
    </div>
  );
}
