// src/demos/chart-06/Demo.jsx
"use client";

import { useState } from "react";
import styles from "./Demo.module.css";

const days = [
  { day: "Mon", now: "barMon", then: "thenMon" },
  { day: "Tue", now: "barTue", then: "thenTue" },
  { day: "Wed", now: "barWed", then: "thenWed" },
  { day: "Thu", now: "barThu", then: "thenThu" },
  { day: "Fri", now: "barFri", then: "thenFri" },
  { day: "Sat", now: "barSat", then: "thenSat" },
  { day: "Sun", now: "barSun", then: "thenSun" },
];

export default function Chart06() {
  const [compareOn, setCompareOn] = useState(false);

  return (
    <main className={styles.stage}>
      <section
        className={styles.card}
        aria-label='Sales this week'
      >
        <span
          className={styles.sheen}
          aria-hidden='true'
        />

        <header className={styles.cardHead}>
          <div className={styles.cardId}>
            <svg
              className={styles.cardMark}
              viewBox='0 0 28 28'
              fill='none'
              aria-hidden='true'
            >
              <rect
                x='0.5'
                y='0.5'
                width='27'
                height='27'
                rx='8.5'
                fill='#171923'
              />
              <path
                d='M7.5 16.6c2.2-3.4 4.4-3.4 6.5 0s4.3 3.4 6.5 0'
                stroke='white'
                strokeWidth='1.5'
                strokeLinecap='round'
              />
              <path
                d='M7.5 11.6c2.2-3.4 4.4-3.4 6.5 0s4.3 3.4 6.5 0'
                stroke='white'
                strokeWidth='1.5'
                strokeLinecap='round'
              />
            </svg>

            <div className={styles.cardHeading}>
              <h1>Sales this week</h1>
              <p>
                Saltmoss store <span>·</span> Nov 2 – 8
              </p>
            </div>
          </div>

          <button
            type='button'
            className={`${styles.compare} ${compareOn ? styles.compareActive : ""}`}
            role='switch'
            aria-checked={compareOn}
            onClick={() => setCompareOn((value) => !value)}
          >
            <span>Compare</span>
            <span className={styles.compareTrack}>
              <span className={styles.compareKnob} />
            </span>
          </button>
        </header>

        <div className={styles.total}>
          <p className={styles.totalNumber}>$18,426</p>

          <div className={styles.totalSide}>
            <p className={styles.changePill}>
              <svg
                viewBox='0 0 13 13'
                fill='none'
                aria-hidden='true'
              >
                <path
                  d='M3.2 8.8 8.6 3.4M4.6 3.2h4.2v4.2'
                  stroke='currentColor'
                  strokeWidth='1.5'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                />
              </svg>
              +7.7%
            </p>
            <p className={styles.totalVs}>
              vs <span>$17,115</span> last week
            </p>
          </div>
        </div>

        <div className={styles.legend}>
          <span className={styles.legendItem}>
            <i className={styles.legendNow} />
            This week
          </span>
          <span className={styles.legendItem}>
            <i className={styles.legendThen} />
            Last week
          </span>
        </div>

        <div className={`${styles.chart} ${compareOn ? styles.compareOn : ""}`}>
          <div
            className={styles.yAxis}
            aria-hidden='true'
          >
            <span>$4k</span>
            <span>$3k</span>
            <span>$2k</span>
            <span>$1k</span>
            <span>$0</span>
          </div>

          <div className={styles.plot}>
            <div
              className={styles.gridLines}
              aria-hidden='true'
            >
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>

            <div className={styles.bars}>
              {days.map((item) => (
                <div
                  className={styles.barSlot}
                  key={item.day}
                >
                  <span className={`${styles.thenBar} ${styles[item.then]}`} />
                  <span className={`${styles.currentBar} ${styles[item.now]}`} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.axis}>
          {days.map((item) => (
            <span key={item.day}>{item.day}</span>
          ))}
        </div>
      </section>
    </main>
  );
}
