"use client";

// src/demos/heatmap-01/Demo.jsx

import { useState } from "react";
import HeatCells from "./components/HeatCells";
import activity from "./data/activity";
import styles from "./Demo.module.css";

const TONES = [
  { id: "green", label: "Green" },
  { id: "blue", label: "Blue" },
  { id: "violet", label: "Violet" },
  { id: "orange", label: "Orange" },
  { id: "pink", label: "Pink" },
];

export default function Demo() {
  const [tone, setTone] = useState("green");

  return (
    <section className={styles.demo}>
      <header className={styles.header}>
        <div>
          <h2 className={styles.title}>Activity Overview</h2>
          <p className={styles.description}>A year of activity, one day at a time.</p>
        </div>

        <span className={styles.period}>Last 365 days</span>
      </header>

      <div className={styles.heatmap}>
        <HeatCells
          data={activity}
          label='Activity, last 365 days'
          unit='contributions'
          tone={tone}
          levels={4}
        />
      </div>

      <div className={styles.footer}>
        <span className={styles.toneLabel}>Color</span>

        <div className={styles.tones}>
          {TONES.map((item) => (
            <button
              key={item.id}
              type='button'
              className={`${styles.toneButton} ${tone === item.id ? styles.toneSelected : ""}`}
              aria-label={`${item.label} tone`}
              aria-pressed={tone === item.id}
              onClick={() => setTone(item.id)}
            >
              <span className={`${styles.toneSwatch} ${styles[item.id]}`} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
