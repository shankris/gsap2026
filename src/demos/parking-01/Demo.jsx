/* src/demos/parking-01/Demo.jsx */

"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import styles from "./Demo.module.css";

gsap.registerPlugin(useGSAP);

const OPTIONS = [
  { min: 15, price: "0.80", label: "+15 min" },
  { min: 30, price: "1.50", label: "+30 min" },
  { min: 60, price: "2.80", label: "+1 h" },
];

const BASE_CLOCK = 18 * 60 + 15;
const PACE = 1.1;
const FULL = 15;

function clock(minutes) {
  const value = ((Math.floor(minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;
}

export default function Demo() {
  const container = useRef(null);
  const card = useRef(null);
  const more = useRef(null);
  const arc = useRef(null);
  const base = useRef(null);
  const tickPath = useRef(null);
  const drag = useRef(null);
  const moved = useRef(false);
  const holdRing = useRef(false);

  const [elapsed, setElapsed] = useState(0);
  const [end, setEnd] = useState(10);
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState(1);
  const [done, setDone] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const left = end - elapsed;
  const minutes = Math.max(0, Math.ceil(left - 0.0001));
  const expired = left <= 0 && !done;
  const endTime = clock(BASE_CLOCK + end);
  const now = clock(BASE_CLOCK + elapsed);
  const message = done ? `Extended to ${endTime}` : "Parking has ended";

  useEffect(() => {
    let last = performance.now();

    const timer = setInterval(() => {
      const now = performance.now();
      const delta = (now - last) / 1000;
      last = now;
      setElapsed((value) => value + delta / PACE);
    }, 100);

    return () => clearInterval(timer);
  }, []);

  useGSAP(
    () => {
      gsap.to(more.current, {
        height: open ? "auto" : 0,
        duration: open ? 0.62 : 0.42,
        ease: open ? "expo.out" : "power3.inOut",
        overwrite: true,
      });

      gsap.to(card.current, {
        top: open ? 0 : 78,
        duration: open ? 0.62 : 0.42,
        ease: open ? "expo.out" : "power3.inOut",
        overwrite: true,
      });

      gsap.to(`.${styles.chev}`, {
        rotation: open ? 180 : 0,
        duration: 0.6,
        ease: "back.out(2)",
      });

      if (open) {
        gsap.fromTo(`.${styles.inner} > *`, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: "power3.out" });
      }
    },
    { dependencies: [open], scope: container },
  );

  useGSAP(
    () => {
      const target = Math.max(0, Math.min(1, left / FULL));
      if (!holdRing.current) {
        gsap.to(arc.current, {
          strokeDashoffset: 1 - target,
          duration: 0.25,
          ease: "power1.out",
          overwrite: true,
        });
      }
    },
    { dependencies: [left], scope: container },
  );

  useGSAP(
    () => {
      const option = container.current.querySelectorAll(`.${styles.opt}`)[choice];
      if (!option) return;

      gsap.to(base.current, {
        x: option.offsetLeft,
        width: option.offsetWidth,
        duration: 0.7,
        ease: "elastic.out(1.05,0.6)",
        overwrite: true,
      });
      gsap.fromTo(
        base.current,
        { scaleY: 0.92 },
        {
          scaleY: 1,
          duration: 0.6,
          ease: "back.out(2)",
        },
      );
    },
    { dependencies: [choice], scope: container },
  );

  useGSAP(
    () => {
      if (!done) return;

      holdRing.current = true;
      const target = Math.max(0, Math.min(1, left / FULL));

      gsap
        .timeline({
          onComplete: () => {
            holdRing.current = false;
          },
        })
        .fromTo(arc.current, { strokeDashoffset: Number(arc.current.style.strokeDashoffset || 0) }, { strokeDashoffset: 1 - Math.min(1, target + 0.035), duration: 0.7, ease: "power3.inOut" })
        .to(arc.current, {
          strokeDashoffset: 1 - target,
          duration: 0.45,
          ease: "power2.out",
        });

      gsap.fromTo(tickPath.current, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.42, delay: 0.62, ease: "power2.out" });

      gsap.fromTo(`.${styles.tick}`, { opacity: 0 }, { opacity: 1, duration: 0.2, delay: 0.62 });

      gsap.to(`.${styles.p}`, {
        scale: 0.5,
        opacity: 0,
        duration: 0.2,
        delay: 0.45,
        ease: "power2.in",
      });

      gsap.fromTo(`.${styles.dial}`, { scale: 0.92 }, { scale: 1, duration: 0.9, delay: 0.55, ease: "elastic.out(1.05,0.6)" });

      const timer = setTimeout(() => setDone(false), 2400);
      return () => clearTimeout(timer);
    },
    { dependencies: [done], scope: container },
  );

  useGSAP(
    () => {
      if (done) {
        gsap.to(`.${styles.lineA}`, {
          yPercent: -100,
          opacity: 0,
          duration: 0.2,
          ease: "power2.in",
        });
        gsap.fromTo(`.${styles.lineB}`, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.55, delay: 0.66, ease: "back.out(2)" });
      } else {
        gsap.to(`.${styles.lineB}`, {
          yPercent: -100,
          opacity: 0,
          duration: 0.2,
          ease: "power2.in",
        });
        gsap.fromTo(`.${styles.lineA}`, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.55, delay: 0.12, ease: "back.out(2)" });
        gsap.to(`.${styles.tick}`, { opacity: 0, duration: 0.2 });
        gsap.fromTo(`.${styles.p}`, { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, delay: 0.12, ease: "elastic.out(1.05,0.6)" });
      }
    },
    { dependencies: [done], scope: container },
  );

  useEffect(() => {
    if (expired) {
      // The expiry state is reflected by the card's warning class and message.
    }
  }, [expired]);

  function pick(index) {
    const next = Math.max(0, Math.min(OPTIONS.length - 1, index));
    setChoice(next);
  }

  function extend() {
    if (done || dismissed) return;

    const add = OPTIONS[choice].min;
    setEnd(Math.max(end, elapsed) + add);
    setDone(true);
    setOpen(false);
    gsap.fromTo(`.${styles.go}`, { scale: 0.96 }, { scale: 1, duration: 0.6, ease: "elastic.out(1.05,0.6)" });
  }

  function dismiss() {
    if (dismissed) return;
    setDismissed(true);
    gsap.to(card.current, {
      x: Math.max(380, card.current.offsetWidth * 1.15),
      rotation: 4,
      opacity: 0,
      duration: 0.35,
      ease: "power2.in",
    });
  }

  function pointerDown(event) {
    if (dismissed || done) return;
    drag.current = { x: event.clientX, y: event.clientY, dx: 0 };
    moved.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function pointerMove(event) {
    if (!drag.current) return;
    const dx = event.clientX - drag.current.x;
    const dy = event.clientY - drag.current.y;

    if (!moved.current && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
      moved.current = true;
    }
    if (!moved.current) return;

    drag.current.dx = Math.max(0, dx) + Math.min(0, dx) * 0.2;
    gsap.set(card.current, {
      x: drag.current.dx,
      rotation: drag.current.dx / 90,
      opacity: 1 - Math.min(0.6, drag.current.dx / 420),
    });
  }

  function pointerUp() {
    if (!drag.current) return;
    const dx = drag.current.dx;
    drag.current = null;

    if (!moved.current) return;
    if (dx > card.current.offsetWidth * 0.32) {
      dismiss();
    } else {
      gsap.to(card.current, {
        x: 0,
        rotation: 0,
        opacity: 1,
        duration: 0.7,
        ease: "elastic.out(1.05,0.6)",
      });
    }
  }

  useEffect(() => {
    function keyDown(event) {
      if (event.key !== "Escape") return;
      if (open) setOpen(false);
      else dismiss();
    }

    window.addEventListener("keydown", keyDown);
    return () => window.removeEventListener("keydown", keyDown);
  }, [open]);

  return (
    <main
      className={styles.stage}
      ref={container}
    >
      <div className={styles.frame}>
        <article
          className={`${styles.kb} ${left <= 5 && left > 0 ? styles.warn : ""} ${expired ? styles.late : ""} ${done ? styles.isDone : ""}`}
          ref={card}
          aria-label='Parking alert'
        >
          <button
            className={styles.head}
            type='button'
            aria-expanded={open}
            aria-controls='parking-more'
            onClick={() => {
              if (moved.current) {
                moved.current = false;
                return;
              }
              if (!dismissed && !done) setOpen((value) => !value);
            }}
            onPointerDown={pointerDown}
            onPointerMove={pointerMove}
            onPointerUp={pointerUp}
            onPointerCancel={pointerUp}
          >
            <span className={styles.dial}>
              <svg
                className={styles.ring}
                viewBox='0 0 48 48'
              >
                <circle
                  className={styles.track}
                  cx='24'
                  cy='24'
                  r='21'
                />
                <circle
                  className={styles.arc}
                  ref={arc}
                  cx='24'
                  cy='24'
                  r='21'
                  pathLength='1'
                  transform='rotate(-90 24 24)'
                />
              </svg>
              <svg
                className={styles.p}
                viewBox='0 0 20 20'
              >
                <path d='M7 15.5V4.5h3.6a3.3 3.3 0 0 1 0 6.6H7' />
              </svg>
              <svg
                className={styles.tick}
                viewBox='0 0 20 20'
              >
                <path
                  ref={tickPath}
                  pathLength='1'
                  d='M5.2 10.4 8.6 13.6 14.9 6.8'
                />
              </svg>
            </span>

            <span className={styles.copy}>
              <span className={styles.top}>
                <span className={styles.app}>Kerb</span>
                <span>·</span>
                <span>{now}</span>
              </span>
              <span className={styles.title}>
                <span className={styles.lineA}>
                  Parking ends in <span className={styles.number}>{minutes}</span> min
                </span>
                <span className={styles.lineB}>{done ? `Extended to ${endTime}` : "Parking has ended"}</span>
              </span>
              <span className={styles.sub}>
                Via Tortona, zone B <span>·</span> ends <b>{endTime}</b>
              </span>
            </span>

            <svg
              className={styles.chev}
              viewBox='0 0 16 16'
            >
              <path d='M4 6.2 8 10l4-3.8' />
            </svg>
          </button>

          <div
            className={styles.more}
            id='parking-more'
            ref={more}
          >
            <div className={styles.inner}>
              <div
                className={styles.opts}
                role='radiogroup'
                aria-label='Extend by'
              >
                <span
                  className={styles.base}
                  ref={base}
                />
                {OPTIONS.map((option, index) => (
                  <button
                    className={`${styles.opt} ${choice === index ? styles.selected : ""}`}
                    type='button'
                    role='radio'
                    aria-checked={choice === index}
                    tabIndex={choice === index ? 0 : -1}
                    key={option.min}
                    onClick={() => pick(index)}
                    onKeyDown={(event) => {
                      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                        event.preventDefault();
                        pick(choice + 1);
                      }
                      if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                        event.preventDefault();
                        pick(choice - 1);
                      }
                    }}
                  >
                    <span>{option.label}</span>
                    <small>€{option.price}</small>
                  </button>
                ))}
              </div>

              <button
                className={styles.go}
                type='button'
                onClick={extend}
              >
                Extend {OPTIONS[choice].label.replace("+", "")} · €{OPTIONS[choice].price}
              </button>
              <button
                className={styles.later}
                type='button'
                onClick={() => setOpen(false)}
              >
                Not now
              </button>
            </div>
          </div>
        </article>
      </div>
      <span
        className={styles.say}
        aria-live='polite'
      >
        {dismissed ? "Alert dismissed." : done ? `Parking extended to ${endTime}.` : expired ? "Your parking has ended." : ""}
      </span>
    </main>
  );
}
