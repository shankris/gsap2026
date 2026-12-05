/* src/demos/timeline-01/Demo.jsx */

"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import styles from "./Demo.module.css";

const stops = [
  {
    year: "2014",
    title: "Cumbre Credit opens in Madrid.",
    line: "Four partners and one idea: patient credit for the companies banks are too slow for.",
    image: "alba.png",
  },
  {
    year: "2016",
    title: "Fund I closes at €180 million.",
    line: "Direct lending to Spanish mid-market companies, from €10 to €40 million a deal.",
    image: "mattina.png",
  },
  {
    year: "2018",
    title: "An office in London.",
    line: "Our first team abroad, to finance growth across the UK and Ireland.",
    image: "mattina.png",
  },
  {
    year: "2020",
    title: "Fund II closes at €420 million.",
    line: "Twenty-two companies financed in a year when credit stood still.",
    image: "mezzogiorno.png",
  },
  {
    year: "2021",
    title: "An office in Frankfurt.",
    line: "Germany, Austria and Switzerland join the map of our borrowers.",
    image: "mezzogiorno.png",
  },
  {
    year: "2023",
    title: "€1 billion under management.",
    line: "Sixty companies in seven countries, with a team of forty-five.",
    image: "notte.png",
  },
  {
    year: "2026",
    title: "Fund IV opens with a climate mandate.",
    line: "Lending for the energy transition of the companies we already know.",
    image: "notte.png",
  },
];

export default function Demo() {
  const [activeIndex, setActiveIndex] = useState(0);

  const rootRef = useRef(null);
  const navRef = useRef(null);
  const pillRefs = useRef([]);
  const puckRef = useRef(null);
  const yearColumns = useRef([]);
  const filmImageRef = useRef(null);
  const titleRef = useRef(null);
  const lineRef = useRef(null);

  const current = stops[activeIndex];

  useGSAP(
    () => {
      const selectedPill = pillRefs.current[activeIndex];
      const puck = puckRef.current;
      const nav = navRef.current;

      if (!selectedPill || !puck || !nav) return;

      const navRect = nav.getBoundingClientRect();
      const pillRect = selectedPill.getBoundingClientRect();

      gsap.to(puck, {
        x: pillRect.left - navRect.left,
        width: pillRect.width,
        duration: 0.65,
        ease: "elastic.out(1, 0.8)",
        overwrite: "auto",
      });

      // Roll the four year digits.
      const digits = current.year.split("").map(Number);

      yearColumns.current.forEach((column, index) => {
        if (!column) return;

        gsap.to(column, {
          yPercent: -digits[index] * 100,
          duration: 1.1,
          ease: "expo.out",
          overwrite: "auto",
        });
      });

      // Animate the milestone text.
      if (titleRef.current) {
        gsap.fromTo(
          titleRef.current,
          {
            y: 12,
            opacity: 0,
            filter: "blur(4px)",
          },
          {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.55,
            ease: "power3.out",
            overwrite: "auto",
          },
        );
      }

      if (lineRef.current) {
        gsap.fromTo(
          lineRef.current,
          {
            y: 10,
            opacity: 0,
          },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            delay: 0.12,
            ease: "power3.out",
            overwrite: "auto",
          },
        );
      }

      // Fade and gently scale the selected photograph.
      if (filmImageRef.current) {
        gsap.fromTo(
          filmImageRef.current,
          {
            opacity: 0.35,
            scale: 1.035,
          },
          {
            opacity: 1,
            scale: 1,
            duration: 0.9,
            ease: "power2.out",
            overwrite: "auto",
          },
        );
      }
    },
    {
      scope: rootRef,
      dependencies: [activeIndex],
    },
  );

  function selectYear(index) {
    if (index === activeIndex) return;
    setActiveIndex(index);
  }

  return (
    <main className={styles.stage}>
      <section
        ref={rootRef}
        className={styles.journey}
        aria-label='Our journey'
      >
        <header className={styles.journeyHead}>
          <span className={styles.brand}>
            <svg
              className={styles.brandMark}
              viewBox='0 0 24 16'
              aria-hidden='true'
            >
              <path
                className={styles.brandPeak}
                d='M1.5 14.5L9 4l3.6 5L15.4 6l7.1 8.5'
              />
              <path
                className={styles.brandBase}
                d='M1.5 14.5h21'
              />
            </svg>

            <span className={styles.brandName}>Cumbre Credit</span>
          </span>

          <span className={styles.journeyLabel}>Our journey</span>
        </header>

        <div className={styles.film}>
          <span
            className={styles.filmShadow}
            aria-hidden='true'
          />

          <div className={styles.filmClip}>
            <img
              ref={filmImageRef}
              key={current.image}
              className={styles.filmImage}
              src={`/demos/timeline-01/${current.image}`}
              alt={`Cumbre Credit journey — ${current.year}`}
            />

            <span
              className={styles.filmSheen}
              aria-hidden='true'
            >
              <span className={styles.filmSheenBand} />
            </span>

            <span
              className={styles.filmEdge}
              aria-hidden='true'
            />

            <span className={styles.filmChip}>
              <span className={styles.filmCity}>Madrid</span>
              <span className={styles.filmHour}>05:54</span>
            </span>

            <span
              className={styles.filmRuler}
              aria-hidden='true'
            >
              <span className={styles.filmHead} />
            </span>
          </div>
        </div>

        <div className={styles.journeyRow}>
          <div
            className={styles.year}
            aria-label={current.year}
          >
            <span className={styles.yearInner}>
              {current.year.split("").map((digit, index) => (
                <span
                  className={styles.digit}
                  key={index}
                >
                  <span
                    className={styles.digitColumn}
                    ref={(element) => {
                      yearColumns.current[index] = element;
                    }}
                  >
                    {Array.from({ length: 10 }, (_, number) => (
                      <span
                        className={styles.digitNumber}
                        key={number}
                      >
                        {number}
                      </span>
                    ))}
                  </span>
                </span>
              ))}
            </span>
          </div>

          <div className={styles.mile}>
            <p
              ref={titleRef}
              className={styles.mileTitle}
            >
              {current.title}
            </p>

            <p
              ref={lineRef}
              className={styles.mileLine}
            >
              {current.line}
            </p>
          </div>
        </div>

        <nav
          ref={navRef}
          className={styles.pills}
          aria-label='Years'
        >
          <span
            ref={puckRef}
            className={styles.puck}
            aria-hidden='true'
          />

          {stops.map((stop, index) => (
            <button
              ref={(element) => {
                pillRefs.current[index] = element;
              }}
              className={`${styles.pill} ${index === activeIndex ? styles.isOn : ""}`}
              type='button'
              key={stop.year}
              aria-pressed={index === activeIndex}
              onClick={() => selectYear(index)}
            >
              {stop.year}
            </button>
          ))}
        </nav>
      </section>
    </main>
  );
}
