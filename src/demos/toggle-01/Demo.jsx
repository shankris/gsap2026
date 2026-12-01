/* src/demos/toggle-01/Demo.jsx */
"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Bold, Italic, Underline } from "lucide-react";
import styles from "./Demo.module.css";

const items = [
  { value: "bold", label: "Bold", Icon: Bold },
  { value: "italic", label: "Italic", Icon: Italic },
  { value: "underline", label: "Underline", Icon: Underline },
];

export default function Toggle01({ variant = "outline", size = "default", spacing = 2, orientation = "horizontal", multiple = true }) {
  const [selected, setSelected] = useState([]);

  function toggle(value) {
    setSelected((current) => {
      if (current.includes(value)) {
        return current.filter((item) => item !== value);
      }

      return multiple ? [...current, value] : [value];
    });
  }

  return (
    <div className={styles.demo}>
      <div
        className={styles.group}
        role='group'
        aria-label='Text formatting'
        data-variant={variant}
        data-size={size}
        data-orientation={orientation}
        style={{ "--toggle-gap": `${spacing * 4}px` }}
      >
        {items.map(({ value, label, Icon }) => {
          const active = selected.includes(value);

          return (
            <motion.button
              key={value}
              type='button'
              className={styles.toggle}
              data-active={active}
              aria-label={label}
              aria-pressed={active}
              onClick={() => toggle(value)}
              whileTap={{ scale: 0.94 }}
              transition={{ duration: 0.15 }}
            >
              {active && (
                <motion.span
                  layoutId='toggle-01-active'
                  className={styles.activeBackground}
                  transition={{
                    type: "spring",
                    stiffness: 500,
                    damping: 35,
                  }}
                />
              )}
              <Icon
                className={styles.icon}
                aria-hidden='true'
              />
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
