/* src/demos/chart-09-stack/Demo.jsx */

"use client";

import styles from "./Demo.module.css";

const channels = [
  {
    id: "organic",
    label: "Organic",
    color: "organic",
  },
  {
    id: "paid",
    label: "Paid",
    color: "paid",
  },
  {
    id: "referral",
    label: "Referral",
    color: "referral",
  },
];

const weeks = [
  { label: "Sep 9", organic: 42, paid: 24, referral: 12 },
  { label: "Sep 16", organic: 51, paid: 27, referral: 15 },
  { label: "Sep 23", organic: 46, paid: 30, referral: 17 },
  { label: "Sep 30", organic: 60, paid: 31, referral: 16 },
  { label: "Oct 7", organic: 55, paid: 34, referral: 20 },
  { label: "Oct 14", organic: 66, paid: 35, referral: 22 },
  { label: "Oct 21", organic: 59, paid: 39, referral: 19 },
  { label: "Oct 28", organic: 72, paid: 40, referral: 24 },
  { label: "Nov 4", organic: 68, paid: 43, referral: 26 },
  { label: "Nov 11", organic: 79, paid: 45, referral: 27 },
  { label: "Nov 18", organic: 74, paid: 49, referral: 29 },
  { label: "Nov 25", organic: 88, paid: 53, referral: 32 },
];

const maxValue = Math.max(...weeks.map((week) => week.organic + week.paid + week.referral));

export default function Demo() {
  return (
    <main className={styles.stage}>
      <section
        className={styles.card}
        aria-label='Signups by channel'
      >
        <header className={styles.cardHead}>
          <div>
            <h1 className={styles.cardTitle}>Signups by channel</h1>
            <p className={styles.cardSub}>Kestrin · last 12 weeks</p>
          </div>

          <button
            className={styles.cardRange}
            type='button'
            tabIndex={-1}
            aria-hidden='true'
          >
            12 weeks
            <svg
              viewBox='0 0 12 12'
              aria-hidden='true'
            >
              <path d='M3 4.6 6 7.6l3-3' />
            </svg>
          </button>
        </header>

        <div className={styles.total}>
          <p className={styles.totalNum}>12,486</p>

          <p className={styles.totalDelta}>
            <svg
              viewBox='0 0 12 12'
              aria-hidden='true'
            >
              <path d='M3 8.4 8.4 3M4.4 3h4v4' />
            </svg>
            <span>+12.4%</span>
          </p>

          <p className={styles.totalVs}>vs previous 12 weeks</p>
        </div>

        <div
          className={styles.legend}
          role='group'
          aria-label='Channels'
        >
          {channels.map((channel) => (
            <button
              className={`${styles.chip} ${styles[channel.color]}`}
              type='button'
              key={channel.id}
            >
              <svg
                className={styles.chipCheck}
                viewBox='0 0 12 12'
                aria-hidden='true'
              >
                <path d='m2.5 6 2.2 2.2 4.8-4.8' />
              </svg>
              {channel.label}
            </button>
          ))}
        </div>

        <div className={styles.chart}>
          <div
            className={styles.chartGrid}
            aria-hidden='true'
          >
            <span />
            <span />
            <span />
            <span />
          </div>

          <div className={styles.chartBars}>
            {weeks.map((week, index) => {
              const total = week.organic + week.paid + week.referral;

              return (
                <div
                  className={styles.col}
                  key={week.label}
                >
                  <div className={styles.colTrack} />

                  <div
                    className={styles.colStack}
                    style={{
                      height: `${(total / maxValue) * 100}%`,
                    }}
                  >
                    <span
                      className={`${styles.seg} ${styles.segOrganic}`}
                      style={{
                        height: `${(week.organic / total) * 100}%`,
                      }}
                    />

                    <span
                      className={`${styles.seg} ${styles.segPaid}`}
                      style={{
                        height: `${(week.paid / total) * 100}%`,
                      }}
                    />

                    <span
                      className={`${styles.seg} ${styles.segReferral} ${styles.segTop}`}
                      style={{
                        height: `${(week.referral / total) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className={styles.axis}>
          {weeks.map((week, index) => (
            <span key={week.label}>{index % 2 === 0 ? week.label : ""}</span>
          ))}
        </div>
      </section>
    </main>
  );
}
