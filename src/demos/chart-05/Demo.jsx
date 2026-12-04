"use client";

// src/demos/chart-05/Demo.jsx

import { useState } from "react";
import SegmentMeter from "./components/SegmentMeter";
import styles from "./Demo.module.css";

const VALUES = [240, 560, 760, 940];

export default function Chart05() {
  const [value, setValue] = useState(560);

  return (
    <main className={styles.demo}>
      <div className={styles.stage}>
        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <div>
              <span className={styles.cardTitle}>Build usage</span>
              <span className={styles.cardCaption}>Monthly build minutes</span>
            </div>

            <span className={styles.plan}>Pro plan</span>
          </div>

          <div className={styles.meterWrap}>
            <SegmentMeter
              value={value}
              max={1000}
              segments={28}
              warnAt={0.7}
              overAt={0.9}
              label='Build minutes'
              unit='min'
            />
          </div>

          <div className={styles.options}>
            {VALUES.map((amount) => (
              <button
                key={amount}
                type='button'
                className={`${styles.option} ${value === amount ? styles.optionActive : ""}`}
                onClick={() => setValue(amount)}
                aria-pressed={value === amount}
              >
                {amount}
              </button>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
