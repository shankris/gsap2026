"use client";

// src/demos/graph-03/Demo.jsx

import { useLayoutEffect, useRef, useState } from "react";
import { BarChart, Bar, Tooltip, ResponsiveContainer, Cell, XAxis } from "recharts";
import gsap from "gsap";

import styles from "./Demo.module.css";
import chartData from "./data.json";

function BarTooltip({ active, payload, coordinate, chartRef }) {
  const tooltipRef = useRef(null);

  useLayoutEffect(() => {
    if (!active || !payload?.length || !coordinate) return;

    const chart = chartRef.current;
    const tooltip = tooltipRef.current;

    if (!chart || !tooltip) return;

    const rect = chart.getBoundingClientRect();

    gsap.set(tooltip, {
      position: "fixed",
      left: rect.left + coordinate.x + 12,
      top: rect.top + coordinate.y + 12,
    });
  }, [active, payload, coordinate?.x, coordinate?.y, chartRef]);

  if (!active || !payload?.length || !coordinate) {
    return null;
  }

  return (
    <div
      ref={tooltipRef}
      className={styles.tooltip}
    >
      <div className={styles.tooltipHeader}>{payload[0].payload.day}</div>

      <div className={styles.tooltipValue}>Sales: {payload[0].value}</div>
    </div>
  );
}

export default function Graph03() {
  const [tooltipActive, setTooltipActive] = useState(false);
  const chartRef = useRef(null);

  const { data, yKey, highlightColor = "#0066ff", defaultColor = "#ccc" } = chartData;

  const maxValue = Math.max(...data.map((item) => item[yKey]));

  return (
    <div
      ref={chartRef}
      className={styles.chartWrapper}
    >
      <ResponsiveContainer
        width='100%'
        height='100%'
      >
        <BarChart
          data={data}
          margin={{
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
          }}
          barCategoryGap={0}
          barGap={0}
          onMouseMove={() => setTooltipActive(true)}
          onMouseLeave={() => setTooltipActive(false)}
        >
          <XAxis
            dataKey='day'
            height={0}
            axisLine={false}
            tickLine={false}
            tick={false}
            padding={{
              left: 0,
              right: 0,
            }}
          />

          <Tooltip
            active={tooltipActive}
            content={(props) => (
              <BarTooltip
                {...props}
                chartRef={chartRef}
              />
            )}
            cursor={false}
            offset={12}
          />

          <Bar
            dataKey={yKey}
            barSize={10}
            radius={[3, 3, 1, 1]}
            activeBar={{
              fill: "#004fee",
            }}
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry[yKey] === maxValue ? highlightColor : defaultColor}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
