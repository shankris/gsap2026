/* src/demos/button-10-request/Demo.jsx */

"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

export default function Demo() {
  const boxRef = useRef(null);
  const btnRef = useRef(null);
  const waitRef = useRef(null);
  const fullRef = useRef(null);
  const outARef = useRef(null);
  const outBRef = useRef(null);
  const outSumRef = useRef(null);
  const liveRef = useRef(null);
  const stateRef = useRef("idle");
  const turningRef = useRef(null);
  const timerRef = useRef(null);
  const spinRef = useRef({ a: 0 });
  const motionRef = useRef(true);
  const [isPaid, setIsPaid] = useState(false);

  const amount = 24;
  const delay = 3;
  const hold = 2.6;

  useEffect(() => {
    motionRef.current = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    return () => {
      turningRef.current?.kill();
      timerRef.current?.kill();
      gsap.killTweensOf([boxRef.current, waitRef.current, fullRef.current, outARef.current, outBRef.current, outSumRef.current, spinRef.current]);
    };
  }, []);

  function stop() {
    turningRef.current?.kill();
    turningRef.current = null;
    timerRef.current?.kill();
    timerRef.current = null;
    gsap.killTweensOf([waitRef.current, fullRef.current]);
  }

  function setText(el, value) {
    gsap.killTweensOf(el);
    gsap.set(el, { yPercent: 0, opacity: 1 });
    el.textContent = value;
  }

  function roll(el, value, direction) {
    if (el.textContent === value) return;

    if (!motionRef.current) {
      el.textContent = value;
      return;
    }

    gsap.killTweensOf(el);
    gsap.to(el, {
      yPercent: -60 * direction,
      opacity: 0,
      duration: 0.12,
      ease: "power2.in",
      onComplete: () => {
        el.textContent = value;
        gsap.fromTo(
          el,
          { yPercent: 60 * direction, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.3,
            ease: "back.out(2)",
          },
        );
      },
    });
  }

  function words(a, b, sum, quick = false, direction = 1) {
    const update = quick ? setText : roll;

    update(outARef.current, a, direction);
    update(outBRef.current, b, direction);
    update(outSumRef.current, sum, direction);

    btnRef.current.setAttribute("aria-label", `${a}, ${sum}. ${b}`);
  }

  function idle(quick = false) {
    stateRef.current = "idle";
    stop();
    setIsPaid(false);

    words("Request from Mika", "Dinner on Friday", `$${amount}`, quick, -1);

    if (quick || !motionRef.current) {
      gsap.set(waitRef.current, { opacity: 0 });
      gsap.set(fullRef.current, { opacity: 0, strokeDashoffset: 1 });
    } else {
      gsap.to(waitRef.current, { opacity: 0, duration: 0.2 });
      gsap.to(fullRef.current, {
        opacity: 0,
        duration: 0.25,
        onComplete: () => gsap.set(fullRef.current, { strokeDashoffset: 1 }),
      });
    }
  }

  function ask() {
    stateRef.current = "asked";
    stop();
    setIsPaid(false);

    words("Requested", "Waiting, tap to cancel", `$${amount}`);
    liveRef.current.textContent = `Request for $${amount} sent to Mika.`;

    gsap.set(fullRef.current, { opacity: 0, strokeDashoffset: 1 });

    if (motionRef.current) {
      gsap.to(waitRef.current, { opacity: 1, duration: 0.25 });

      turningRef.current = gsap.to(spinRef.current, {
        a: "+=360",
        duration: 1.1,
        ease: "none",
        repeat: -1,
        onUpdate: () => {
          waitRef.current.setAttribute("transform", `rotate(${spinRef.current.a.toFixed(2)} 22 22)`);
        },
      });

      gsap.fromTo(boxRef.current, { scale: 0.97 }, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.5)" });
    } else {
      gsap.set(waitRef.current, { opacity: 1 });
    }

    timerRef.current = gsap.delayedCall(delay, paid);
  }

  function paid() {
    if (stateRef.current !== "asked") return;

    stateRef.current = "paid";
    stop();
    setIsPaid(true);

    words("Paid", "Mika sent it just now", `+$${amount}`);
    liveRef.current.textContent = `Mika paid $${amount}.`;

    if (motionRef.current) {
      gsap.to(waitRef.current, { opacity: 0, duration: 0.2 });

      gsap.fromTo(
        fullRef.current,
        { opacity: 1, strokeDashoffset: 1 },
        {
          strokeDashoffset: 0,
          duration: 0.55,
          ease: "power2.out",
        },
      );

      gsap.fromTo(boxRef.current, { scale: 1.03 }, { scale: 1, duration: 0.7, ease: "elastic.out(1, 0.45)" });
    } else {
      gsap.set(waitRef.current, { opacity: 0 });
      gsap.set(fullRef.current, {
        opacity: 1,
        strokeDashoffset: 0,
      });
    }

    timerRef.current = gsap.delayedCall(hold, () => idle());
  }

  function press() {
    if (stateRef.current === "idle") {
      ask();
    } else if (stateRef.current === "asked") {
      idle();
      liveRef.current.textContent = "Request cancelled.";
    } else {
      idle();
    }
  }

  return (
    <main className={styles.stage}>
      <div
        className={`${styles.rq} ${isPaid ? styles.paid : ""}`}
        ref={boxRef}
      >
        <button
          type='button'
          className={styles.btn}
          ref={btnRef}
          onClick={press}
        >
          <span className={styles.disc}>
            <b className={styles.who}>MK</b>

            <svg
              className={styles.ring}
              viewBox='0 0 44 44'
              aria-hidden='true'
            >
              <circle
                className={styles.wait}
                ref={waitRef}
                cx='22'
                cy='22'
                r='20'
                pathLength='1'
              />
              <circle
                className={styles.full}
                ref={fullRef}
                cx='22'
                cy='22'
                r='20'
                pathLength='1'
                transform='rotate(-90 22 22)'
              />
            </svg>
          </span>

          <span className={styles.words}>
            <span className={styles.clipA}>
              <b ref={outARef}>Request from Mika</b>
            </span>
            <span className={styles.clipB}>
              <span ref={outBRef}>Dinner on Friday</span>
            </span>
          </span>

          <span className={styles.sum}>
            <span className={styles.clipSum}>
              <b ref={outSumRef}>$24</b>
            </span>
          </span>
        </button>
      </div>

      <span
        className={styles.live}
        aria-live='polite'
        ref={liveRef}
      />
    </main>
  );
}
