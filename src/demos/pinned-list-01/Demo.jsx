/* src/demos/pinned-list-01/Demo.jsx */
"use client";

import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { Pin, PinOff } from "lucide-react";
import ITEMS from "./data.json";
import styles from "./Demo.module.css";

const transition = {
  type: "spring",
  stiffness: 380,
  damping: 32,
  mass: 0.8,
};

function Row({ item, onToggle }) {
  return (
    <motion.div
      layout
      layoutId={`pinned-item-${item.id}`}
      transition={transition}
      className={styles.item}
    >
      <span className={styles.itemName}>{item.name}</span>

      <button
        type='button'
        aria-label={item.pinned ? `Unpin ${item.name}` : `Pin ${item.name}`}
        className={styles.trigger}
        onClick={() => onToggle(item.id)}
      >
        {item.pinned ? (
          <PinOff
            size={16}
            strokeWidth={1.8}
          />
        ) : (
          <Pin
            size={16}
            strokeWidth={1.8}
          />
        )}
      </button>
    </motion.div>
  );
}

export default function Demo() {
  const [items, setItems] = useState(ITEMS);

  const pinned = items.filter((item) => item.pinned);
  const unpinned = items.filter((item) => !item.pinned);

  const toggle = (id) => {
    setItems((previous) => previous.map((item) => (item.id === id ? { ...item, pinned: !item.pinned } : item)));
  };

  return (
    <div className={styles.demo}>
      <LayoutGroup id='pinned-list'>
        <div className={styles.list}>
          <section className={styles.group}>
            <AnimatePresence initial={false}>
              {pinned.length > 0 && (
                <motion.div
                  key='pinned-label'
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className={styles.label}
                >
                  Pinned
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div
              layout
              className={styles.items}
            >
              <AnimatePresence initial={false}>
                {pinned.map((item) => (
                  <Row
                    key={item.id}
                    item={item}
                    onToggle={toggle}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          </section>

          <section className={styles.group}>
            <AnimatePresence initial={false}>
              {unpinned.length > 0 && (
                <motion.div
                  key='all-label'
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className={styles.label}
                >
                  All
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div
              layout
              className={styles.items}
            >
              <AnimatePresence initial={false}>
                {unpinned.map((item) => (
                  <Row
                    key={item.id}
                    item={item}
                    onToggle={toggle}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          </section>
        </div>
      </LayoutGroup>
    </div>
  );
}
