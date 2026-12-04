"use client";

// src/demos/chart-08/Demo.jsx

import SparkBars from "./components/SparkBars";
import styles from "./Demo.module.css";

const hourlyRequests = [
  { label: "12 AM", value: 18 },
  { label: "1 AM", value: 14 },
  { label: "2 AM", value: 12 },
  { label: "3 AM", value: 10 },
  { label: "4 AM", value: 9 },
  { label: "5 AM", value: 11 },
  { label: "6 AM", value: 17 },
  { label: "7 AM", value: 28 },
  { label: "8 AM", value: 42 },
  { label: "9 AM", value: 56 },
  { label: "10 AM", value: 63 },
  { label: "11 AM", value: 58 },
  { label: "12 PM", value: 51 },
  { label: "1 PM", value: 48 },
  { label: "2 PM", value: 55 },
  { label: "3 PM", value: 68 },
  { label: "4 PM", value: 82 },
  { label: "5 PM", value: 94 },
  { label: "6 PM", value: 88 },
  { label: "7 PM", value: 76 },
  { label: "8 PM", value: 61 },
  { label: "9 PM", value: 49 },
  { label: "10 PM", value: 35 },
  { label: "11 PM", value: 24 },
];

export default function Chart08() {
  return (
    <main className={styles.demo}>
      <div className={styles.stage}>
        <div className={styles.chartWrap}>
          <SparkBars
            data={hourlyRequests}
            label='Requests today'
            unit='requests'
            mark='bar = 1 hour'
          />
        </div>
      </div>
    </main>
  );
}
