/* src/demos/chart-01-bar/Demo.jsx */
"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import revenue from "./data.json";
import styles from "./Demo.module.css";

const WIDTH = 760;
const HEIGHT = 320;

const LEFT = 52;
const RIGHT = 16;
const TOP = 20;
const BASELINE = 258;

const MAX_VALUE = 5000;
const TICKS = [0, 1000, 2000, 3000, 4000, 5000];

const PLOT_WIDTH = WIDTH - LEFT - RIGHT;
const PLOT_HEIGHT = BASELINE - TOP;
const SLOT_WIDTH = PLOT_WIDTH / revenue.length;
const BAR_WIDTH = 30;

const formatCurrency = (value) => `$${value.toLocaleString("en-US")}`;

const formatAxis = (value) => (value === 0 ? "$0" : `$${value / 1000}k`);

export default function Demo() {
  const [activeIndex, setActiveIndex] = useState(null);
  const reduceMotion = useReducedMotion();

  const getBarGeometry = (value, index) => {
    const height = (value / MAX_VALUE) * PLOT_HEIGHT;
    const x = LEFT + index * SLOT_WIDTH + (SLOT_WIDTH - BAR_WIDTH) / 2;

    return {
      x,
      y: BASELINE - height,
      height,
    };
  };

  const activeItem = activeIndex !== null ? revenue[activeIndex] : null;

  return (
    <div className={styles.demo}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div>
            <h3>Annual Revenue Overview</h3>
            <p>Fiscal year 2026 performance metrics.</p>
          </div>

          {activeItem && (
            <div className={styles.activeValue}>
              <span>{activeItem.label}</span>
              <strong>{formatCurrency(activeItem.value)}</strong>
            </div>
          )}
        </div>

        <div className={styles.chart}>
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            className={styles.svg}
            role='img'
            aria-label='Monthly revenue bar chart from January to December'
          >
            {/* Horizontal grid lines and Y-axis labels */}
            {TICKS.map((tick) => {
              const y = BASELINE - (tick / MAX_VALUE) * PLOT_HEIGHT;

              return (
                <g key={tick}>
                  <line
                    x1={LEFT}
                    y1={y}
                    x2={WIDTH - RIGHT}
                    y2={y}
                    className={styles.gridLine}
                  />

                  <text
                    x={LEFT - 12}
                    y={y + 4}
                    textAnchor='end'
                    className={styles.axisLabel}
                  >
                    {formatAxis(tick)}
                  </text>
                </g>
              );
            })}

            {/* Bars */}
            {revenue.map((item, index) => {
              const bar = getBarGeometry(item.value, index);
              const isActive = activeIndex === index;

              return (
                <g key={item.label}>
                  <motion.rect
                    x={bar.x}
                    width={BAR_WIDTH}
                    rx={5}
                    fill={isActive ? "#526f49" : "#91a987"}
                    initial={
                      reduceMotion
                        ? false
                        : {
                            y: BASELINE,
                            height: 0,
                          }
                    }
                    animate={{
                      y: bar.y,
                      height: bar.height,
                    }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.75,
                      delay: reduceMotion ? 0 : index * 0.045,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    onMouseEnter={() => setActiveIndex(index)}
                    onMouseLeave={() => setActiveIndex(null)}
                    onFocus={() => setActiveIndex(index)}
                    onBlur={() => setActiveIndex(null)}
                    tabIndex={0}
                    role='button'
                    aria-label={`${item.label}: ${formatCurrency(item.value)}`}
                    className={styles.bar}
                  />

                  <text
                    x={bar.x + BAR_WIDTH / 2}
                    y={BASELINE + 23}
                    textAnchor='middle'
                    className={isActive ? styles.activeAxisLabel : styles.axisLabel}
                  >
                    {item.label}
                  </text>

                  {/* Hover value tooltip */}
                  {isActive && (
                    <g className={styles.tooltip}>
                      <rect
                        x={bar.x + BAR_WIDTH / 2 - 39}
                        y={Math.max(2, bar.y - 34)}
                        width='78'
                        height='25'
                        rx='6'
                      />
                      <text
                        x={bar.x + BAR_WIDTH / 2}
                        y={Math.max(2, bar.y - 34) + 16}
                        textAnchor='middle'
                      >
                        {formatCurrency(item.value)}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        <div className={styles.footer}>
          <span>Monthly revenue</span>
          <span>USD ($)</span>
        </div>
      </div>
    </div>
  );
}
