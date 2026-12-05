// src/demos/chart-06/Demo.jsx
"use client";

import { useState } from "react";
import styles from "./Demo.module.css";

const days = [
  { day: "Mon", now: "barMon", then: "thenMon", current: 2140, previous: 1980 },
  { day: "Tue", now: "barTue", then: "thenTue", current: 2380, previous: 2450 },
  { day: "Wed", now: "barWed", then: "thenWed", current: 2210, previous: 1890 },
  { day: "Thu", now: "barThu", then: "thenThu", current: 3120, previous: 2640 },
  { day: "Fri", now: "barFri", then: "thenFri", current: 2960, previous: 2710 },
  { day: "Sat", now: "barSat", then: "thenSat", current: 3410, previous: 3050 },
  { day: "Sun", now: "barSun", then: "thenSun", current: 2206, previous: 2390 },
];

export default function Chart06() {
  const [compareOn, setCompareOn] = useState(false);
  const [hoveredDay, setHoveredDay] = useState(null);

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
              {days.map((item, index) => {
                const change = ((item.current - item.previous) / item.previous) * 100;

                const maxValue = Math.max(item.current, item.previous);
                const barHeight = (maxValue / 4000) * 100;
                const pillTop = Math.max(0, 100 - barHeight - 7);

                return (
                  <div
                    className={`${styles.barSlot} ${hoveredDay === item.day ? styles.barSlotHovered : ""} ${hoveredDay && hoveredDay !== item.day ? styles.barSlotDimmed : ""}`}
                    key={item.day}
                    onMouseEnter={() => setHoveredDay(item.day)}
                    onMouseLeave={() => setHoveredDay(null)}
                  >
                    <span
                      className={styles.thenBar}
                      style={{ height: `${(item.previous / 4000) * 100}%` }}
                    />

                    <span
                      className={styles.currentBar}
                      style={{ height: `${(item.current / 4000) * 100}%` }}
                    />

                    {compareOn && (
                      <span
                        className={`${styles.dayChange} ${change >= 0 ? styles.positive : styles.negative}`}
                        style={{
                          top: `${pillTop}%`,
                          animationDelay: `${0.2 + index * 0.1}s`,
                        }}
                      >
                        {change >= 0 ? "+" : ""}
                        {change.toFixed(1)}%
                      </span>
                    )}

                    {hoveredDay === item.day && (
                      <div
                        className={styles.tooltip}
                        style={{ bottom: `${barHeight + 4}%` }}
                      >
                        <strong>
                          {item.day}, Nov {index + 2}
                        </strong>

                        <span className={styles.tooltipValue}>${item.current.toLocaleString("en-US")}</span>

                        <div className={`${styles.tooltipChange} ${change >= 0 ? styles.tooltipPositive : styles.tooltipNegative}`}>
                          <svg
                            viewBox='0 0 13 13'
                            fill='none'
                            aria-hidden='true'
                          >
                            {change >= 0 ? (
                              <path
                                d='M3.2 8.8 8.6 3.4M4.6 3.2h4.2v4.2'
                                stroke='currentColor'
                                strokeWidth='1.5'
                                strokeLinecap='round'
                                strokeLinejoin='round'
                              />
                            ) : (
                              <path
                                d='M3.2 4.2 8.6 9.6M4.6 9.8h4.2V5.6'
                                stroke='currentColor'
                                strokeWidth='1.5'
                                strokeLinecap='round'
                                strokeLinejoin='round'
                              />
                            )}
                          </svg>

                          <span>
                            {change >= 0 ? "+" : ""}
                            {change.toFixed(1)}%
                          </span>

                          <span className={styles.tooltipVs}>vs ${item.previous.toLocaleString("en-US")}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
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
