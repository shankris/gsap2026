"use client";

// src/demos/donut-01/Demo.jsx

import { useState } from "react";
import QuotaRing from "./components/QuotaRing";
import styles from "./Demo.module.css";

const STORAGE_OPTIONS = [12, 46, 78, 96];

export default function Donut01() {
  const [usedStorage, setUsedStorage] = useState(72);

  return (
    <main className={styles.demo}>
      <div className={styles.stage}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardTitle}>Storage overview</span>
            <span className={styles.cardCaption}>Personal plan</span>
          </div>

          <div className={styles.ringWrap}>
            <QuotaRing
              value={usedStorage}
              max={100}
              label='Storage'
              unit='GB'
            />
          </div>

          <div className={styles.cardFooter}>
            <span>Storage usage</span>
            <strong>{usedStorage}% used</strong>
          </div>

          <div className={styles.options}>
            {STORAGE_OPTIONS.map((amount) => (
              <button
                key={amount}
                type='button'
                className={`${styles.option} ${usedStorage === amount ? styles.optionActive : ""}`}
                onClick={() => setUsedStorage(amount)}
                aria-pressed={usedStorage === amount}
              >
                {amount} GB
              </button>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
