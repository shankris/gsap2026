"use client";

// src/demos/dashboard-01/cards/CardNewClients.jsx

import { useLayoutEffect, useRef } from "react";
import { TrendingUp } from "lucide-react";
import { gsap } from "gsap";
import clientsData from "../data/newClients.json";
import styles from "../Demo.module.css";
import NumberRoll from "../components/NumberRoll";

const CHART_WIDTH = 280;
const CHART_HEIGHT = 76;
const PADDING = 8;

export default function CardNewClients({ period = "1d" }) {
  const cardData = clientsData[period];
  const lineRef = useRef(null);
  const areaRef = useRef(null);
  const pointsRef = useRef(null);

  const chartData = cardData.chart || [];

  const maxValue = Math.max(...chartData, 1);

  const points = chartData.map((value, index) => {
    const x = chartData.length > 1 ? PADDING + (index / (chartData.length - 1)) * (CHART_WIDTH - PADDING * 2) : CHART_WIDTH / 2;

    const y = CHART_HEIGHT - PADDING - (value / maxValue) * (CHART_HEIGHT - PADDING * 2);

    return { x, y, value };
  });

  const linePath = points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");

  const areaPath = points.length > 0 ? `${linePath} L ${points[points.length - 1].x} ${CHART_HEIGHT} L ${points[0].x} ${CHART_HEIGHT} Z` : "";

  useLayoutEffect(() => {
    const line = lineRef.current;
    const area = areaRef.current;
    const dots = pointsRef.current?.querySelectorAll("circle");

    if (!line) return;

    const length = line.getTotalLength();

    gsap.killTweensOf([line, area, dots]);

    gsap.set(line, {
      strokeDasharray: length,
      strokeDashoffset: length,
    });

    gsap.set(area, { opacity: 0 });

    gsap.set(dots, {
      opacity: 0,
      scale: 0,
      transformOrigin: "center",
    });

    const timeline = gsap.timeline();

    timeline.to(line, {
      strokeDashoffset: 0,
      duration: 1.2,
      ease: "power2.out",
    });

    timeline.to(
      area,
      {
        opacity: 1,
        duration: 0.7,
      },
      "-=0.5",
    );

    timeline.to(
      dots,
      {
        opacity: 1,
        scale: 1,
        duration: 0.3,
        stagger: 0.045,
        ease: "back.out(1.7)",
      },
      "-=0.5",
    );

    return () => timeline.kill();
  }, [period, chartData]);

  return (
    <section className={styles.kpiCard}>
      <div className={styles.kpiHeader}>
        <span className={styles.kpiTitle}>New Users</span>
        <span className={styles.kpiPeriod}>{cardData.periodLabel}</span>
      </div>

      <div className={styles.newClientsMetric}>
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

      <div className={styles.newClientsChart}>
        <svg
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
          preserveAspectRatio='none'
          role='img'
          aria-label={`New clients trend for ${cardData.periodLabel}`}
        >
          <defs>
            <linearGradient
              id='clientsChartGradient'
              x1='0'
              y1='0'
              x2='0'
              y2='1'
            >
              <stop
                offset='0%'
                stopColor='#206bc4'
                stopOpacity='0.2'
              />
              <stop
                offset='100%'
                stopColor='#206bc4'
                stopOpacity='0'
              />
            </linearGradient>
          </defs>

          <path
            ref={areaRef}
            d={areaPath}
            className={styles.newClientsArea}
          />

          <path
            ref={lineRef}
            d={linePath}
            className={styles.newClientsLine}
          />

          <g ref={pointsRef}>
            {points.map((point, index) => (
              <circle
                key={index}
                cx={point.x}
                cy={point.y}
                r='3'
                className={styles.newClientsPoint}
              >
                <title>{point.value} new clients</title>
              </circle>
            ))}
          </g>
        </svg>
      </div>
    </section>
  );
}
