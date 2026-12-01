/* src/demos/tab-05/Demo.jsx */
"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import styles from "./Demo.module.css";

const tabs = [
  { value: "overview", label: "Overview" },
  { value: "analytics", label: "Analytics" },
  { value: "reports", label: "Reports" },
  { value: "settings", label: "Settings" },
];

const analytics = [
  ["Page views", "+25%"],
  ["Visitors", "3,240"],
  ["Bounce rate", "41%"],
  ["Avg. session", "2m 14s"],
];

function TabPanel({ activeTab }) {
  const content = {
    overview: {
      title: "Overview",
      description: "View your key metrics and recent project activity. Track progress across all your active projects.",
      body: "You have 12 active projects and 3 pending tasks.",
    },
    analytics: {
      title: "Analytics",
      description: "Track performance and user engagement metrics. Monitor trends and identify growth opportunities.",
    },
    reports: {
      title: "Reports",
      description: "5 reports are ready to export.",
    },
    settings: {
      title: "Settings",
      description: "Manage your account preferences and options. Customize your experience to fit your needs.",
      body: "Configure notifications, security, and themes.",
    },
  };

  const current = content[activeTab];

  return (
    <motion.div
      key={activeTab}
      className={styles.card}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      <div className={styles.cardHeader}>
        <h3 className={styles.cardTitle}>{current.title}</h3>
        <p className={styles.cardDescription}>{current.description}</p>
      </div>

      {activeTab === "analytics" ? (
        <div className={styles.analytics}>
          {analytics.map(([label, value]) => (
            <div
              className={styles.metric}
              key={label}
            >
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
      ) : current.body ? (
        <div className={styles.cardContent}>{current.body}</div>
      ) : null}
    </motion.div>
  );
}

export default function Tab05() {
  const [activeTab, setActiveTab] = useState("overview");
  const [focusedTab, setFocusedTab] = useState("overview");

  function handleKeyDown(event, currentIndex) {
    let nextIndex = currentIndex;

    switch (event.key) {
      case "ArrowRight":
        nextIndex = (currentIndex + 1) % tabs.length;
        break;
      case "ArrowLeft":
        nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = tabs.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();

    const nextTab = tabs[nextIndex].value;
    setActiveTab(nextTab);
    setFocusedTab(nextTab);
    document.getElementById(`tab-05-${nextTab}`)?.focus();
  }

  return (
    <div className={styles.demo}>
      <div className={styles.tabs}>
        <div
          className={styles.tabList}
          role='tablist'
          aria-label='Dashboard sections'
        >
          {tabs.map((tab, index) => {
            const active = activeTab === tab.value;

            return (
              <button
                key={tab.value}
                id={`tab-05-${tab.value}`}
                type='button'
                role='tab'
                aria-selected={active}
                aria-controls='tab-05-panel'
                tabIndex={focusedTab === tab.value ? 0 : -1}
                className={styles.tab}
                onClick={() => {
                  setActiveTab(tab.value);
                  setFocusedTab(tab.value);
                }}
                onFocus={() => setFocusedTab(tab.value)}
                onKeyDown={(event) => handleKeyDown(event, index)}
              >
                {active && (
                  <motion.span
                    layoutId='tab-05-active'
                    className={styles.activeBackground}
                    transition={{
                      type: "spring",
                      stiffness: 500,
                      damping: 35,
                    }}
                  />
                )}
                <span className={styles.tabLabel}>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div
          id='tab-05-panel'
          role='tabpanel'
          aria-labelledby={`tab-05-${activeTab}`}
          className={styles.panel}
          tabIndex={0}
        >
          <div
            id='tab-05-panel'
            role='tabpanel'
            aria-labelledby={`tab-05-${activeTab}`}
            className={styles.panel}
            tabIndex={0}
          >
            <motion.div
              layout
              transition={{
                layout: {
                  duration: 0.35,
                  ease: [0.22, 1, 0.36, 1],
                },
              }}
            >
              <AnimatePresence mode='wait'>
                <TabPanel activeTab={activeTab} />
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
