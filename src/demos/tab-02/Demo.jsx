/* src/demos/tab-02/Demo.jsx */
"use client";

import { useState } from "react";
import { motion } from "motion/react";
import styles from "./Demo.module.css";

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "activity", label: "Activity" },
  { id: "messages", label: "Messages" },
  { id: "profile", label: "Profile" },
];

const indicatorTransition = {
  type: "spring",
  bounce: 0.2,
  duration: 0.5,
};

export default function Demo() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className={styles.demo}>
      <div className={styles.tabContainer}>
        <div className={styles.divider} />

        <div
          className={styles.tabList}
          role='tablist'
          aria-label='Navigation'
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type='button'
                role='tab'
                aria-selected={isActive}
                className={styles.tab}
                onClick={() => setActiveTab(tab.id)}
              >
                <div className={styles.tabLabel}>
                  <span className={isActive ? styles.activeLabel : ""}>{tab.label}</span>
                </div>

                {isActive && (
                  <motion.div
                    layoutId='four-item-active-indicator'
                    className={styles.activeIndicator}
                    transition={indicatorTransition}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
