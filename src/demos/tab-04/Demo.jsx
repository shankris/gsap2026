/* src/demos/tab-04/Demo.jsx */
"use client";

import { useState } from "react";
import { motion } from "motion/react";
import styles from "./Demo.module.css";

const TABS = [
  { value: "overview", title: "Overview" },
  { value: "activity", title: "Activity" },
  { value: "settings", title: "Settings" },
];

export default function Tab04() {
  const [active, setActive] = useState("overview");
  const [mode, setMode] = useState("children");
  const [exitDelay, setExitDelay] = useState(200);
  const [hover, setHover] = useState(false);

  const selectTab = (value) => setActive(value);

  return (
    <div className={styles.stage}>
      <div className={styles.demo}>
        <div className={styles.tabs}>
          {mode === "parent" && (
            <motion.div
              className={styles.highlight}
              layoutId='tab04-highlight'
              transition={{
                type: "spring",
                stiffness: 350,
                damping: 30,
              }}
              style={{
                left: `${TABS.findIndex((tab) => tab.value === active) * (100 / 3)}%`,
              }}
            />
          )}

          {TABS.map((tab) => (
            <button
              key={tab.value}
              type='button'
              className={`${styles.tab} ${active === tab.value ? styles.active : ""}`}
              onClick={() => selectTab(tab.value)}
              onMouseEnter={() => hover && selectTab(tab.value)}
            >
              {mode === "children" && active === tab.value && (
                <motion.span
                  layoutId='tab04-highlight'
                  className={styles.highlight}
                  transition={{
                    type: "spring",
                    stiffness: 350,
                    damping: 30,
                  }}
                />
              )}
              <span className={styles.label}>{tab.title}</span>
            </button>
          ))}
        </div>
      </div>

      <div className={styles.controls}>
        <label>
          <span>Mode</span>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
          >
            <option value='children'>Children</option>
            <option value='parent'>Parent</option>
          </select>
        </label>

        <label>
          <span>Exit delay</span>
          <select
            value={exitDelay}
            onChange={(e) => setExitDelay(Number(e.target.value))}
          >
            <option value={0}>0ms</option>
            <option value={100}>100ms</option>
            <option value={200}>200ms</option>
            <option value={400}>400ms</option>
            <option value={600}>600ms</option>
          </select>
        </label>

        <label className={styles.check}>
          <input
            type='checkbox'
            checked={hover}
            onChange={(e) => setHover(e.target.checked)}
          />
          Hover
        </label>
      </div>
    </div>
  );
}
