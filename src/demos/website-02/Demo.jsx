"use client";

// src/demos/website-02/Demo.jsx

import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const stats = [
  {
    tab: "Teams",
    value: "12,400",
    unit: "teams",
    label: "teams plan their week in Ferrow",
    note: "up from 3,100 in 2024",
  },
  {
    tab: "Uptime",
    value: "99.98%",
    unit: "uptime",
    label: "uptime over the last twelve months",
    note: "checked every 30 seconds",
  },
  {
    tab: "Countries",
    value: "38",
    unit: "countries",
    label: "countries, in fourteen languages",
    note: "from Lisbon to Osaka",
  },
  {
    tab: "Rating",
    value: "4.9",
    unit: "average rating",
    label: "on the App Store and Google Play",
    note: "from 3,180 reviews",
    stars: 5,
  },
];

const ROLL = 0.9;
const TURNS = 1;
const RIPPLE = 0.05;
const BOUNCE = 1.5;

function RollingNumber({ value, digitRefs }) {
  const parts = [];
  let digitIndex = 0;

  for (const [index, character] of Array.from(value).entries()) {
    if (/\d/.test(character)) {
      const currentIndex = digitIndex++;

      parts.push(
        <span
          className={styles.digitWheel}
          key={`digit-${index}`}
        >
          <span
            className={styles.digitStrip}
            ref={(element) => {
              digitRefs.current[currentIndex] = element;
            }}
          >
            {Array.from({ length: 40 }, (_, number) => (
              <span key={number}>{number % 10}</span>
            ))}
          </span>
        </span>,
      );
    } else {
      parts.push(
        <span
          className={styles.numberSign}
          key={`sign-${index}`}
        >
          {character}
        </span>,
      );
    }
  }

  return <span className={styles.value}>{parts}</span>;
}

export default function Demo() {
  const [activeIndex, setActiveIndex] = useState(0);

  const activeStat = stats[activeIndex];

  const digitRefs = useRef([]);
  const unitBoxRef = useRef(null);
  const unitTextRef = useRef(null);
  const labelTextRef = useRef(null);
  const noteBoxRef = useRef(null);
  const noteTextRef = useRef(null);
  const ruleRef = useRef(null);

  useLayoutEffect(() => {
    let cancelled = false;
    let timeline;

    const startAnimation = () => {
      if (cancelled) return;

      const digits = activeStat.value.replace(/\D/g, "").split("");

      timeline = gsap.timeline({
        delay: 0.35,
      });

      // Roll each digit independently.
      digitRefs.current.forEach((wheel, index) => {
        if (!wheel) return;

        const digit = Number(digits[index]);
        const rank = digits.length - 1 - index;

        const extraTurns = Math.max(0, Math.round(TURNS) + 1 - Math.floor(rank / 2));

        const targetPosition = 10 + digit + extraTurns * 10;
        const digitHeight = wheel.children[0]?.getBoundingClientRect().height;

        if (!digitHeight) return;

        const duration = ROLL * (1 + 0.16 * extraTurns);
        const delay = rank * RIPPLE;

        timeline.fromTo(
          wheel,
          { y: -10 * digitHeight },
          {
            y: -targetPosition * digitHeight,
            duration,
            delay,
            ease: BOUNCE > 0 ? `back.out(${BOUNCE})` : "power3.out",
          },
          0,
        );
      });

      // Reveal the unit.
      if (unitBoxRef.current && unitTextRef.current) {
        timeline.fromTo(
          unitBoxRef.current,
          { width: 0 },
          {
            width: unitTextRef.current.offsetWidth,
            duration: 0.55,
            ease: "power3.inOut",
          },
          0,
        );

        timeline.fromTo(
          unitTextRef.current,
          { yPercent: 80, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.6,
            ease: "back.out(1.6)",
          },
          0.2,
        );
      }

      // Reveal the label.
      if (labelTextRef.current) {
        timeline.fromTo(
          labelTextRef.current,
          { yPercent: 80, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.6,
            ease: "back.out(1.6)",
          },
          0.26,
        );
      }

      // Reveal the note.
      if (noteBoxRef.current && noteTextRef.current) {
        timeline.fromTo(
          noteBoxRef.current,
          { width: 0 },
          {
            width: noteTextRef.current.offsetWidth,
            duration: 0.55,
            ease: "power3.inOut",
          },
          0,
        );

        timeline.fromTo(
          noteTextRef.current,
          { yPercent: 80, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.6,
            ease: "back.out(1.6)",
          },
          0.32,
        );
      }

      // Draw the underline.
      if (ruleRef.current) {
        timeline.fromTo(
          ruleRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: ROLL * 1.2,
            ease: "power2.out",
          },
          0.34,
        );
      }
    };

    const fontsReady = document.fonts?.ready || Promise.resolve();
    fontsReady.then(startAnimation);

    return () => {
      cancelled = true;
      timeline?.kill();
    };
  }, [activeIndex, activeStat.value]);

  function handleTabClick(index) {
    if (index === activeIndex) return;
    setActiveIndex(index);
  }

  const showRollingNumber = true;

  return (
    <main className={styles.demo}>
      <section className={styles.stage}>
        <header className={styles.heading}>
          <p className={styles.kicker}>Ferrow in numbers</p>
          <h1 className={styles.title}>
            Trusted by teams <span>in every time zone</span>
          </h1>
        </header>

        <div
          className={styles.stat}
          aria-live='polite'
        >
          <div
            key={activeStat.tab}
            className={`${styles.statContent} ${showRollingNumber ? styles.initialContent : ""}`}
          >
            <div className={styles.measure}>
              <div className={styles.number}>
                {showRollingNumber ? (
                  <RollingNumber
                    value={activeStat.value}
                    digitRefs={digitRefs}
                  />
                ) : (
                  <span className={styles.value}>{activeStat.value}</span>
                )}

                {showRollingNumber ? (
                  <span
                    className={styles.unit}
                    ref={unitBoxRef}
                  >
                    <span ref={unitTextRef}>{activeStat.unit}</span>
                  </span>
                ) : (
                  <span className={styles.unit}>{activeStat.unit}</span>
                )}
              </div>

              <span
                className={`${styles.rule} ${showRollingNumber ? styles.animatedRule : ""}`}
                ref={showRollingNumber ? ruleRef : null}
              />
            </div>

            {showRollingNumber ? (
              <p className={styles.label}>
                <span ref={labelTextRef}>{activeStat.label}</span>
              </p>
            ) : (
              <p className={styles.label}>{activeStat.label}</p>
            )}

            <p className={styles.note}>
              {activeStat.stars && (
                <span
                  className={styles.stars}
                  aria-label='5 stars'
                >
                  ★★★★★
                </span>
              )}

              {showRollingNumber ? (
                <span
                  className={styles.noteBox}
                  ref={noteBoxRef}
                >
                  <span ref={noteTextRef}>{activeStat.note}</span>
                </span>
              ) : (
                <span>{activeStat.note}</span>
              )}
            </p>
          </div>
        </div>

        <nav
          className={styles.tabs}
          aria-label='Ferrow statistics'
        >
          <span
            className={`${styles.pill} ${styles[`pill${activeIndex}`]}`}
            aria-hidden='true'
          />

          {stats.map((stat, index) => (
            <button
              key={stat.tab}
              type='button'
              className={`${styles.tab} ${index === activeIndex ? styles.activeTab : ""}`}
              aria-pressed={index === activeIndex}
              onClick={() => handleTabClick(index)}
            >
              {stat.tab}
            </button>
          ))}
        </nav>
      </section>

      <footer className={styles.footer}>
        <p>Figures as of October 2026. Uptime measured across all regions.</p>
      </footer>
    </main>
  );
}
