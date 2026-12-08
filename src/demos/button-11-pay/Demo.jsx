/* src/demos/button-11-pay/Demo.jsx */

"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

export default function Demo() {
  const [paid, setPaid] = useState(false);
  const boxRef = useRef(null);
  const sheetRef = useRef(null);
  const checkRef = useRef(null);
  const ringRef = useRef(null);
  const sheenRef = useRef(null);
  const sumRef = useRef(null);
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);
  const firstRun = useRef(true);

  useEffect(() => {
    gsap.set(sheetRef.current, { opacity: 1, rotation: 0 });
    gsap.set(checkRef.current, { opacity: 0, strokeDashoffset: 1 });
    gsap.set([ringRef.current, sheenRef.current], { opacity: 0 });
  }, []);

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }

    const title = paid ? "Paid" : "Mark as paid";
    const subtitle = paid ? "Today, tap to undo" : "Invoice 1042, due Friday";
    const direction = paid ? 1 : -1;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) {
      titleRef.current.textContent = title;
      subtitleRef.current.textContent = subtitle;
      gsap.set(sheetRef.current, { opacity: paid ? 0 : 1, rotation: 0 });
      gsap.set(checkRef.current, { opacity: paid ? 1 : 0, strokeDashoffset: paid ? 0 : 1 });
      gsap.set([ringRef.current, sheenRef.current], { opacity: 0 });
      return;
    }

    const rollText = (el, value) => {
      gsap
        .timeline()
        .to(el, {
          yPercent: -60 * direction,
          opacity: 0,
          duration: 0.12,
          ease: "power2.in",
        })
        .call(() => {
          el.textContent = value;
        })
        .fromTo(el, { yPercent: 60 * direction, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.3, ease: "back.out(2)" });
    };

    rollText(titleRef.current, title);
    rollText(subtitleRef.current, subtitle);

    const tl = gsap.timeline();

    if (paid) {
      tl.to(sheetRef.current, { opacity: 0, duration: 0.15 }, 0).fromTo(checkRef.current, { opacity: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.4, delay: 0.12, ease: "power2.out" }, 0).fromTo(ringRef.current, { opacity: 0.9, scale: 1 }, { opacity: 0, scale: 1.9, duration: 0.7, ease: "power2.out" }, 0).fromTo(sheenRef.current, { xPercent: -110, opacity: 1 }, { xPercent: 230, opacity: 0, duration: 0.9, ease: "power2.inOut" }, 0).fromTo(sumRef.current, { scale: 1.12 }, { scale: 1, duration: 0.6, ease: "back.out(3)" }, 0).fromTo(boxRef.current, { scale: 0.97 }, { scale: 1, duration: 0.7, ease: "elastic.out(1, 0.5)" }, 0);
    } else {
      tl.to(
        checkRef.current,
        {
          opacity: 0,
          duration: 0.15,
          onComplete: () => gsap.set(checkRef.current, { strokeDashoffset: 1 }),
        },
        0,
      )
        .to(sheetRef.current, { opacity: 1, rotation: -10, duration: 0.25, delay: 0.08 }, 0)
        .to(sheetRef.current, { rotation: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" }, 0.25);
    }

    return () => tl.kill();
  }, [paid]);

  return (
    <main className={styles.stage}>
      <div
        ref={boxRef}
        className={`${styles.mp} ${paid ? styles.paid : ""}`}
      >
        <button
          type='button'
          className={styles.btn}
          aria-pressed={paid}
          onClick={() => setPaid((value) => !value)}
          onPointerDown={() => gsap.to(boxRef.current, { scale: 0.97, duration: 0.12, overwrite: true })}
          onPointerUp={() => gsap.to(boxRef.current, { scale: 1, duration: 0.5, ease: "back.out(3)", overwrite: true })}
          onPointerLeave={() => gsap.to(boxRef.current, { scale: 1, duration: 0.5, ease: "back.out(3)", overwrite: true })}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse" && !paid) {
              gsap.fromTo(sheetRef.current, { rotation: 0 }, { keyframes: { rotation: [0, -7, 5, -2, 0] }, duration: 0.5, ease: "none", overwrite: true });
            }
          }}
        >
          <i
            ref={sheenRef}
            className={styles.sheen}
            aria-hidden='true'
          />

          <span className={styles.disc}>
            <i
              ref={ringRef}
              className={styles.ring}
              aria-hidden='true'
            />
            <svg
              className={styles.icon}
              viewBox='0 0 44 44'
              aria-hidden='true'
            >
              <g
                ref={sheetRef}
                className={styles.sheet}
              >
                <path d='M15.5 12.5h9.2l3.8 3.8v15.2h-13Z' />
                <path d='M24.5 12.7v3.8h3.8' />
                <path d='M18.5 21h7M18.5 24.5h7M18.5 28h4' />
              </g>
              <path
                ref={checkRef}
                className={styles.check}
                d='M14.5 22.5l5 5 10-11'
                pathLength='1'
              />
            </svg>
          </span>

          <span className={styles.words}>
            <span className={styles.clipA}>
              <b ref={titleRef}>Mark as paid</b>
            </span>
            <span className={styles.clipB}>
              <span ref={subtitleRef}>Invoice 1042, due Friday</span>
            </span>
          </span>

          <span
            ref={sumRef}
            className={styles.sum}
          >
            $1,240
          </span>
        </button>
      </div>
    </main>
  );
}
