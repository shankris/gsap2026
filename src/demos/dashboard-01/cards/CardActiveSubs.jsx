"use client";

// src/demos/dashboard-01/cards/CardActiveSubs.jsx

import { useLayoutEffect, useRef, useState } from "react";
import { TrendingUp } from "lucide-react";
import { gsap } from "gsap";
import subscriptionsData from "../data/activeSubscriptions.json";
import styles from "../Demo.module.css";
import NumberRoll from "../components/NumberRoll";

const CHART_WIDTH = 320;
const CHART_HEIGHT = 112;
const LEFT = 10;
const RIGHT = 310;
const TOP = 8;
const BOTTOM = 92;

const formatNumber = (value) => new Intl.NumberFormat("en-US").format(value);

function createPoints(values, maxValue) {
  return values.map((value, index) => {
    const x = values.length === 1 ? (LEFT + RIGHT) / 2 : LEFT + (index / (values.length - 1)) * (RIGHT - LEFT);

    const y = BOTTOM - (value / maxValue) * (BOTTOM - TOP);

    return { x, y, value };
  });
}

function createPath(points) {
  return points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");
}

export default function CardActiveSubs({ period = "1d" }) {
  const cardData = subscriptionsData[period];

  const previousLineRef = useRef(null);
  const currentLineRef = useRef(null);
  const previousDotsRef = useRef(null);
  const currentDotsRef = useRef(null);

  const [activePoint, setActivePoint] = useState(null);

  const previousData = cardData.chart["2025"];
  const currentData = cardData.chart["2026"];

  const maxValue = Math.max(...previousData, ...currentData) * 1.12;

  const previousPoints = createPoints(previousData, maxValue);
  const currentPoints = createPoints(currentData, maxValue);

  const previousPath = createPath(previousPoints);
  const currentPath = createPath(currentPoints);

  useLayoutEffect(() => {
    const previousLine = previousLineRef.current;
    const currentLine = currentLineRef.current;

    if (!previousLine || !currentLine) return;

    const lines = [previousLine, currentLine];

    const dots = [...previousDotsRef.current.querySelectorAll("circle"), ...currentDotsRef.current.querySelectorAll("circle")];

    lines.forEach((line) => {
      const length = line.getTotalLength();

      gsap.set(line, {
        strokeDasharray: length,
        strokeDashoffset: length,
      });
    });

    gsap.set(dots, {
      opacity: 0,
      scale: 0,
      transformOrigin: "center",
    });

    const timeline = gsap.timeline();

    timeline.to(lines, {
      strokeDashoffset: 0,
      duration: 1,
      stagger: 0.15,
      ease: "power2.out",
    });

    timeline.to(
      dots,
      {
        opacity: 1,
        scale: 1,
        duration: 0.3,
        stagger: 0.025,
        ease: "back.out(1.7)",
      },
      "-=0.35",
    );

    setActivePoint(null);

    return () => timeline.kill();
  }, [period]);

  const showTooltip = (index) => {
    setActivePoint({
      index,
      x: currentPoints[index].x,
      y: currentPoints[index].y,
    });
  };

  return (
    <section className={styles.kpiCard}>
      <div className={styles.kpiHeader}>
        <span className={styles.kpiTitle}>Active Subscriptions</span>
        <span className={styles.kpiPeriod}>{cardData.periodLabel}</span>
      </div>

      <div className={styles.activeSubsMetric}>
        <NumberRoll
          value={cardData.value}
          className={styles.kpiMetricValue}
        />

        <span className={styles.kpiChange}>
          <TrendingUp
            size={14}
            strokeWidth={2}
          />
          <span>{cardData.change}%</span>
        </span>
      </div>

      <div
        className={styles.activeSubsChart}
        onPointerLeave={() => setActivePoint(null)}
      >
        <svg
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
          preserveAspectRatio='none'
          role='img'
          aria-label='Active subscriptions comparison between 2025 and 2026'
        >
          <g className={styles.activeSubsGrid}>
            <line
              x1={LEFT}
              y1='20'
              x2={RIGHT}
              y2='20'
            />
            <line
              x1={LEFT}
              y1='54'
              x2={RIGHT}
              y2='54'
            />
            <line
              x1={LEFT}
              y1={88}
              x2={RIGHT}
              y2={88}
            />
          </g>

          <path
            ref={previousLineRef}
            d={previousPath}
            className={styles.activeSubsPreviousLine}
          />

          <path
            ref={currentLineRef}
            d={currentPath}
            className={styles.activeSubsCurrentLine}
          />

          <g ref={previousDotsRef}>
            {previousPoints.map((point, index) => (
              <circle
                key={`previous-${index}`}
                cx={point.x}
                cy={point.y}
                r='3.5'
                className={styles.activeSubsPreviousDot}
                onPointerEnter={() => showTooltip(index)}
              />
            ))}
          </g>

          <g ref={currentDotsRef}>
            {currentPoints.map((point, index) => (
              <circle
                key={`current-${index}`}
                cx={point.x}
                cy={point.y}
                r='3.5'
                className={styles.activeSubsCurrentDot}
                onPointerEnter={() => showTooltip(index)}
              />
            ))}
          </g>
        </svg>

        {activePoint && (
          <div
            className={styles.activeSubsTooltip}
            style={{
              left: `${(activePoint.x / CHART_WIDTH) * 100}%`,
              top: `${(activePoint.y / CHART_HEIGHT) * 100}%`,
            }}
          >
            <div className={styles.activeSubsTooltipRow}>
              <span className={styles.activeSubsTooltip2026}>2026</span>
              <strong>{formatNumber(currentData[activePoint.index])}</strong>
            </div>

            <div className={styles.activeSubsTooltipRow}>
              <span className={styles.activeSubsTooltip2025}>2025</span>
              <strong>{formatNumber(previousData[activePoint.index])}</strong>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
