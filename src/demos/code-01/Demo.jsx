"use client";

// src/demos/code-01/Demo.jsx

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const LENGTH = 6;
const HOLD = 2.6;

export default function Demo() {
  const [code, setCode] = useState("");
  const [focused, setFocused] = useState(false);
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [error, setError] = useState(false);
  const [verified, setVerified] = useState(false);

  const inputRef = useRef(null);
  const boxesRef = useRef([]);
  const boxesEl = useRef(null);
  const ringRef = useRef(null);
  const doneRef = useRef(null);
  const tickRef = useRef(null);
  const timerRef = useRef(null);
  const previousRef = useRef("");

  useEffect(() => {
    inputRef.current?.focus();
    setFocused(true);
  }, []);

  useEffect(() => {
    const boxes = boxesRef.current.filter(Boolean);
    gsap.from(boxes, {
      y: 18,
      opacity: 0,
      duration: 0.6,
      stagger: 0.05,
      ease: "power3.out",
      clearProps: "transform,opacity",
    });
    return () => {
      gsap.killTweensOf(boxes);
      gsap.killTweensOf(ringRef.current);
      gsap.killTweensOf(boxesEl.current);
      clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    const index = Math.min(code.length, LENGTH - 1);
    const box = boxesRef.current[index];
    if (!box || !ringRef.current) return;

    gsap.to(ringRef.current, {
      x: box.offsetLeft,
      opacity: focused && !busy && !verified ? 1 : 0,
      duration: 0.38,
      ease: "back.out(1.8)",
      overwrite: true,
    });
    ringRef.current.classList.toggle("is-full", code.length >= LENGTH);
  }, [code, focused, busy, verified]);

  useEffect(() => {
    const previous = previousRef.current;

    code.split("").forEach((digit, i) => {
      if (digit === previous[i]) return;
      const number = boxesRef.current[i]?.firstElementChild;
      if (number) {
        gsap.fromTo(number, { scale: 0.3, y: 10, opacity: 0 }, { scale: 1, y: 0, opacity: 1, duration: 0.45, ease: "back.out(2.4)", delay: i === code.length - 1 ? 0 : i * 0.05 });
      }
    });

    previousRef.current = code;
  }, [code]);

  useEffect(() => {
    if (code.length !== LENGTH || busy) return;

    setBusy(true);
    setError(false);
    setVerified(false);

    const boxes = boxesRef.current;
    const ring = ringRef.current;
    const done = doneRef.current;
    const tick = tickRef.current;

    const tl = gsap.timeline({
      onComplete: () => {
        if (wrong) {
          setError(true);
          gsap
            .timeline({
              onComplete: () => {
                setCode("");
                previousRef.current = "";
                setBusy(false);
              },
            })
            .to(boxesEl.current, {
              keyframes: { x: [0, -10, 9, -7, 5, -2, 0] },
              duration: 0.45,
              ease: "power1.inOut",
            })
            .to(
              boxes,
              {
                y: 16,
                scale: 0.7,
                opacity: 0,
                duration: 0.24,
                stagger: 0.05,
                ease: "power2.in",
              },
              "+=0.3",
            );
        } else {
          setVerified(true);
          const middle = boxesEl.current.offsetWidth / 2;
          const length = tick.getTotalLength();

          gsap
            .timeline()
            .to(boxes, {
              x: (i) => middle - (boxes[i].offsetLeft + boxes[i].offsetWidth / 2),
              scale: 0.55,
              opacity: 0,
              duration: 0.42,
              stagger: { each: 0.02, from: "edges" },
              ease: "power3.in",
            })
            .fromTo(done, { opacity: 0, scaleX: 0.25, scaleY: 0.8 }, { opacity: 1, scaleX: 1, scaleY: 1, duration: 0.6, ease: "back.out(1.8)" }, "-=0.1")
            .fromTo(tick, { strokeDasharray: length, strokeDashoffset: length }, { strokeDashoffset: 0, duration: 0.4, ease: "power2.out" }, "-=0.25");

          timerRef.current = setTimeout(() => {
            gsap.to(done, { opacity: 0, scaleX: 0.3, duration: 0.28 });
            gsap.to(boxes, {
              x: 0,
              scale: 1,
              opacity: 1,
              duration: 0.55,
              stagger: { each: 0.03, from: "center" },
              ease: "back.out(1.6)",
              delay: 0.25,
              onComplete: () => {
                setCode("");
                previousRef.current = "";
                setVerified(false);
                setBusy(false);
                setError(false);
              },
            });
          }, HOLD * 1000);
        }
      },
    });

    gsap.to(ring, { opacity: 0, duration: 0.2 });
    tl.to(boxes, {
      keyframes: { y: [0, -7, 0] },
      duration: 0.42,
      stagger: 0.056,
      ease: "power1.inOut",
    });
  }, [code, busy, wrong]);

  function handleChange(e) {
    if (busy) return;
    const value = e.target.value.replace(/\D/g, "").slice(0, LENGTH);
    setCode(value);
    setError(false);
  }

  return (
    <main className={styles.stage}>
      <div className={styles.code}>
        <label
          className={styles.label}
          htmlFor='code-input'
        >
          Enter the 6-digit code we sent you
        </label>

        <div className={`${styles.field} ${error ? styles.wrong : ""}`}>
          <input
            ref={inputRef}
            autoFocus
            className={styles.input}
            id='code-input'
            type='text'
            inputMode='numeric'
            autoComplete='one-time-code'
            maxLength={LENGTH}
            value={code}
            readOnly={busy}
            onChange={handleChange}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            aria-describedby='code-status'
            aria-invalid={error}
          />

          <div
            className={styles.boxes}
            ref={boxesEl}
          >
            {Array.from({ length: LENGTH }, (_, i) => (
              <span
                className={`${styles.box} ${code[i] ? styles.full : ""}`}
                ref={(el) => (boxesRef.current[i] = el)}
                key={i}
              >
                {code[i] && <span>{code[i]}</span>}
              </span>
            ))}

            <span
              className={styles.ring}
              ref={ringRef}
            >
              <span className={styles.caret} />
            </span>
          </div>

          <div
            className={styles.done}
            ref={doneRef}
          >
            <svg viewBox='0 0 24 24'>
              <path
                ref={tickRef}
                d='M5 12.5l4.6 4.6L19 7.6'
              />
            </svg>
            <span>Verified</span>
          </div>
        </div>

        <p
          className={`${styles.status} ${verified ? styles.ok : ""} ${error ? styles.no : ""}`}
          id='code-status'
          role='status'
          aria-live='polite'
        >
          {verified ? "Code verified." : error ? "That code is not right. Try again." : busy ? "Checking…" : ""}
        </p>

        <label className={styles.fail}>
          <input
            type='checkbox'
            checked={wrong}
            onChange={(e) => setWrong(e.target.checked)}
            disabled={busy}
          />
          <span className={styles.failBox}>
            <svg viewBox='0 0 16 16'>
              <path d='M3.5 8.5l3 3 6-7' />
            </svg>
          </span>
          <span>Make the code wrong</span>
        </label>
      </div>
    </main>
  );
}
