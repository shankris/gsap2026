/* src/demos/tab-03/Demo.jsx */
"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Activity, BarChart3, FileText, LayoutDashboard, Settings } from "lucide-react";
import styles from "./Demo.module.css";

const tabs = [
  {
    value: "overview",
    label: "Overview",
    icon: LayoutDashboard,
    title: "Overview",
    description: "View your key metrics and recent project activity. Track progress across all your active projects.",
    content: "You have 12 active projects and 3 pending tasks.",
  },
  {
    value: "analytics",
    label: "Analytics",
    icon: BarChart3,
    title: "Analytics",
    description: "Track performance and user engagement metrics. Monitor trends and identify growth opportunities.",
    metrics: [
      ["Page views", "+25%"],
      ["Visitors", "3,240"],
      ["Bounce rate", "41%"],
      ["Avg. session", "2m 14s"],
    ],
  },
  {
    value: "reports",
    label: "Reports",
    icon: FileText,
    title: "Reports",
    description: "5 reports are ready to export.",
    content: "Your latest reports are ready to review and download.",
  },
  {
    value: "settings",
    label: "Settings",
    icon: Settings,
    title: "Settings",
    description: "Manage your account preferences and options. Customize your experience to fit your needs.",
    content: "Configure notifications, security, and themes.",
  },
];

export default function Demo() {
  const [activeTab, setActiveTab] = useState("overview");
  const [variant, setVariant] = useState("default");
  const [orientation, setOrientation] = useState("horizontal");

  const activeContent = tabs.find((tab) => tab.value === activeTab);

  return (
    <div className={styles.demo}>
      <div className={styles.stage}>
        <div className={styles.playground}>
          <div className={styles.toolbar}>
            <div className={styles.controlGroup}>
              <span className={styles.controlLabel}>Variant</span>
              <div className={styles.segmentedControl}>
                <button
                  type='button'
                  className={variant === "default" ? styles.selected : ""}
                  onClick={() => setVariant("default")}
                >
                  Default
                </button>
                <button
                  type='button'
                  className={variant === "line" ? styles.selected : ""}
                  onClick={() => setVariant("line")}
                >
                  Line
                </button>
              </div>
            </div>

            <div className={styles.controlGroup}>
              <span className={styles.controlLabel}>Orientation</span>
              <div className={styles.segmentedControl}>
                <button
                  type='button'
                  className={orientation === "horizontal" ? styles.selected : ""}
                  onClick={() => setOrientation("horizontal")}
                >
                  Horizontal
                </button>
                <button
                  type='button'
                  className={orientation === "vertical" ? styles.selected : ""}
                  onClick={() => setOrientation("vertical")}
                >
                  Vertical
                </button>
              </div>
            </div>
          </div>

          <div className={`${styles.tabs} ${orientation === "vertical" ? styles.vertical : ""}`}>
            <div
              className={`${styles.tabsList} ${variant === "line" ? styles.lineVariant : styles.defaultVariant}`}
              role='tablist'
              aria-orientation={orientation}
            >
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.value;

                return (
                  <button
                    key={tab.value}
                    type='button'
                    role='tab'
                    id={`tab-${tab.value}`}
                    aria-selected={isActive}
                    aria-controls={`panel-${tab.value}`}
                    tabIndex={isActive ? 0 : -1}
                    className={`${styles.tabTrigger} ${isActive ? styles.active : ""}`}
                    onClick={() => setActiveTab(tab.value)}
                  >
                    <Icon
                      size={15}
                      strokeWidth={1.8}
                    />
                    <span>{tab.label}</span>

                    {isActive && variant === "line" && (
                      <motion.span
                        layoutId='tab-03-indicator'
                        className={styles.indicator}
                        transition={{
                          type: "spring",
                          stiffness: 450,
                          damping: 35,
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div
              className={styles.panel}
              role='tabpanel'
              id={`panel-${activeTab}`}
              aria-labelledby={`tab-${activeTab}`}
            >
              <motion.div
                layout
                className={styles.panelContent}
                transition={{
                  layout: {
                    duration: 0.4,
                    ease: [0.22, 1, 0.36, 1],
                  },
                }}
              >
                <AnimatePresence
                  mode='wait'
                  initial={false}
                >
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.2 }}
                    className={styles.panelInner}
                  >
                    <div className={styles.cardHeader}>
                      <h3>{activeContent.title}</h3>
                      <p>{activeContent.description}</p>
                    </div>

                    {activeContent.metrics ? (
                      <div className={styles.metrics}>
                        {activeContent.metrics.map(([label, value]) => (
                          <div
                            className={styles.metricRow}
                            key={label}
                          >
                            <span>{label}</span>
                            <strong>{value}</strong>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className={styles.cardContent}>{activeContent.content}</div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
