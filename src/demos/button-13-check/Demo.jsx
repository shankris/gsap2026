/* src/demos/button-13-check/Demo.jsx */

"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const days = Array.from({ length: 21 }, (_, i) => ({
  day: i + 4,
  week: ["Fri", "Sat", "Sun", "Mon", "Tue", "Wed", "Thu"][i % 7],
}));

const unavailable = [5, 6, 9, 18, 19, 20];

export default function Demo() {
  const pillRef = useRef(null);
  const reelRef = useRef(null);
  const reelWinRef = useRef(null);
  const timelineRef = useRef(null);
  const busyRef = useRef(false);

  const [phase, setPhase] = useState("check");
  const [remaining, setRemaining] = useState(900);

  useEffect(() => {
    return () => timelineRef.current?.kill();
  }, []);

  useEffect(() => {
    if (phase !== "held") return;

    const timer = setInterval(() => {
      setRemaining((value) => Math.max(0, value - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [phase]);

  const widthTo = (width, duration = 0.5) => {
    const pill = pillRef.current;
    const em = parseFloat(getComputedStyle(pill).fontSize);

    return gsap.to(pill, {
      width: width * em,
      duration,
      ease: "elastic.out(1, 0.5)",
    });
  };

  const startCheck = () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setPhase("scan");

    const reel = reelRef.current;
    const win = reelWinRef.current;
    const dayWidth = reel.querySelector(`.${styles.day}`).getBoundingClientRect().width;
    const target = win.clientWidth / 2 - 8.5 * dayWidth;

    gsap.set(reel, { x: 0 });

    timelineRef.current?.kill();
    timelineRef.current = gsap.timeline({
      onComplete: () => {
        setPhase("found");
        widthTo(21, 0.65).eventCallback("onComplete", () => {
          busyRef.current = false;
        });
      },
    });

    timelineRef.current
      .to(pillRef.current, {
        width: `${17.5}em`,
        duration: 0.35,
        ease: "power2.out",
      })
      .to(
        reel,
        {
          x: target - 105,
          duration: 0.7,
          ease: "power2.in",
        },
        0.2,
      )
      .to(reel, {
        x: target,
        duration: 0.8,
        ease: "elastic.out(1, 0.5)",
      });
  };

  const holdRoom = () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setRemaining(900);
    setPhase("held");

    widthTo(13.6, 0.55).eventCallback("onComplete", () => {
      busyRef.current = false;
    });
  };

  const reset = () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setPhase("check");
    setRemaining(900);

    widthTo(16, 0.55).eventCallback("onComplete", () => {
      busyRef.current = false;
    });
  };

  const handleClick = () => {
    if (phase === "check") startCheck();
    else if (phase === "found") holdRoom();
    else if (phase === "held") reset();
  };

  const time = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;

  return (
    <main className={styles.stage}>
      <section
        className={styles.wrap}
        aria-label='Casa Albe availability'
      >
        <button
          ref={pillRef}
          className={styles.pill}
          type='button'
          onClick={handleClick}
          aria-label={phase === "check" ? "Check availability" : phase === "found" ? "Book now" : "Reset availability"}
        >
          <span className={styles.bg}>
            <span className={styles.sheen} />
          </span>

          <span
            className={styles.face}
            data-active={phase === "check"}
          >
            <svg
              className={styles.icon}
              viewBox='0 0 20 20'
              aria-hidden='true'
            >
              <rect
                x='3.2'
                y='4.4'
                width='13.6'
                height='12.4'
                rx='2.6'
              />
              <path d='M3.2 8.4h13.6M7 2.8v3M13 2.8v3' />
            </svg>
            <span>Check availability</span>
          </span>

          <span
            className={styles.scanFace}
            data-active={phase === "scan"}
          >
            <span className={styles.scanLabel}>Finding available dates</span>
            <span
              className={styles.reelWin}
              ref={reelWinRef}
            >
              <span
                className={styles.reel}
                ref={reelRef}
              >
                {days.map(({ day, week }) => (
                  <span
                    className={[styles.day, unavailable.includes(day) ? styles.dayOut : "", day >= 12 && day <= 14 ? styles.dayFree : ""].join(" ")}
                    key={day}
                  >
                    <span>{week}</span>
                    <strong>{day}</strong>
                  </span>
                ))}
              </span>
            </span>
          </span>

          <span
            className={styles.face}
            data-active={phase === "found"}
          >
            <span className={styles.foundText}>
              <strong>3 rooms left</strong>
              <small>Dec 12 – 15 · 3 nights</small>
            </span>
            <span className={styles.book}>
              Book now
              <svg
                viewBox='0 0 20 20'
                aria-hidden='true'
              >
                <path d='M4 10h11M10 5l5 5-5 5' />
              </svg>
            </span>
          </span>

          <span
            className={styles.face}
            data-active={phase === "held"}
          >
            <svg
              className={styles.heldIcon}
              viewBox='0 0 20 20'
              aria-hidden='true'
            >
              <path d='m4.5 10.5 3.5 3.5 7.5-8' />
            </svg>
            <span className={styles.heldText}>
              <small>Held for</small>
              <strong>{time}</strong>
            </span>
          </span>
        </button>

        <div
          className={styles.meta}
          aria-live='polite'
        >
          <span data-active={phase === "check"}>Casa Albe · Lake Orta · 2 guests</span>
          <span data-active={phase === "scan"}>Checking dates for your stay</span>
          <span data-active={phase === "found"}>Best rate · free cancellation until Dec 9</span>
          <span data-active={phase === "held"}>We’ll keep your room while you book</span>
        </div>
      </section>
    </main>
  );
}
