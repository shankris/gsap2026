"use client";

// src/demos/button-07/Demo.jsx

import CopyButton from "./components/CopyButton";
import styles from "./Demo.module.css";

const apiKey = "sk_live_8f2a9c7d4e1b6a3f";

export default function Demo() {
  return (
    <div className={styles.demo}>
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <div>
            <h3>API Key</h3>
            <p>Use this key to authenticate your requests.</p>
          </div>

          <span className={styles.status}>Active</span>
        </div>

        <div className={styles.keyRow}>
          <code>{apiKey}</code>

          <CopyButton value={apiKey} />
        </div>

        <p className={styles.note}>Keep your API key private. Do not share it publicly.</p>
      </div>
    </div>
  );
}
