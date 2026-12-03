"use client";

// src/demos/dashboard-01/Demo.jsx

import { useState } from "react";
import data from "./data/dashboard.json";

import PeriodSelector from "./components/PeriodSelector";
import TrafficSources from "./components/TrafficSources";
import VisitorsByCountry from "./components/VisitorsByCountry";

import CardSales from "./cards/CardSales";
import CardRevenue from "./cards/CardRevenue";
import CardNewClients from "./cards/CardNewClients";
import CardActiveSubs from "./cards/CardActiveSubs";

import styles from "./Demo.module.css";

export default function Dashboard01() {
  const [period, setPeriod] = useState("day");

  const periodData = data.periods[period];
  const periodLabel = {
    day: "Today",
    week: "Last 7 days",
    month: "Last 30 days",
  }[period];

  return (
    <main className={styles.demo}>
      <div className={styles.header}>
        <div className={styles.heading}>
          <h2>Analytics overview</h2>
          <p>Monitor your website performance</p>
        </div>

        <PeriodSelector
          value={period}
          onChange={setPeriod}
        />
      </div>

      {/* Row 1 - KPI cards */}
      <div className={styles.kpiCards}>
        <CardSales period={period} />
        <CardRevenue period={period} />
        <CardNewClients period={period} />
        <CardActiveSubs period={period} />
      </div>

      {/* Row 2 - Charts */}
      <div className={styles.chartCards}>
        <TrafficSources
          data={periodData.trafficSources.items}
          signUps={periodData.trafficSources.signUps}
          caption={periodData.caption}
        />

        <VisitorsByCountry
          data={periodData.visitorsByCountry}
          caption={periodData.caption}
        />
      </div>
    </main>
  );
}
