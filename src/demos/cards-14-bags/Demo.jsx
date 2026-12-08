/* src/demos/cards-14-bags/Demo.jsx */

"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const shapes = ["M4.5 11.5h15A1.5 1.5 0 0 1 21 13v13a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 26V13a1.5 1.5 0 0 1 1.5-1.5ZM9 11.5V9a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2.5M8 15.5v8M16 15.5v8", "M7.5 9.5h9A1.5 1.5 0 0 1 18 11v15a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 26V11a1.5 1.5 0 0 1 1.5-1.5ZM9.5 9.5v-7h5v7M9 27.5V29M15 27.5V29M9.5 14.5h5", "M4 18.5c0-3 2-5 4-5h8c2 0 4 2 4 5V26a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 26ZM8.5 13.5c0-3 1.5-4.5 3.5-4.5s3.5 1.5 3.5 4.5M4 20h16"];

const times = ["2 pm", "4 pm", "6 pm"];

export default function Demo() {
  const [count, setCount] = useState(2);
  const [time, setTime] = useState(1);
  const [stored, setStored] = useState(false);

  const bagRefs = useRef([]);
  const countRef = useRef(null);
  const timePillRef = useRef(null);
  const goTextRef = useRef(null);
  const statusRef = useRef(null);
  const progressRef = useRef(null);
  const previousCount = useRef(2);
  const busy = useRef(false);
  const timeline = useRef(null);

  const animateText = (el) => {
    if (!el) return;
    gsap.fromTo(el, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.3, ease: "back.out(2)", overwrite: true });
  };

  useEffect(() => {
    bagRefs.current.forEach((bag, i) => {
      gsap.set(bag, {
        scaleY: i < count ? 1 : 0.4,
        opacity: i < count ? 1 : 0.16,
      });
    });

    gsap.fromTo(
      bagRefs.current.slice(0, count),
      { scaleY: 0.3, opacity: 0 },
      {
        scaleY: 1,
        opacity: 1,
        duration: 0.6,
        delay: 0.25,
        stagger: 0.08,
        ease: "back.out(2.6)",
      },
    );
  }, []);

  useEffect(() => {
    const previous = previousCount.current;
    if (previous === count) return;

    const direction = count > previous ? 1 : -1;
    gsap.fromTo(countRef.current, { yPercent: 60 * direction, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.3, ease: "back.out(2)", overwrite: true });

    bagRefs.current.forEach((bag, i) => {
      if (!bag || i < previous === i < count) return;

      if (i < count) {
        gsap.fromTo(bag, { opacity: 0.16, scaleY: 0.4 }, { opacity: 1, scaleY: 1, duration: 0.55, ease: "back.out(2.6)", overwrite: true });
      } else {
        gsap.to(bag, {
          opacity: 0.16,
          duration: 0.3,
          ease: "power2.out",
          overwrite: true,
        });
      }
    });

    previousCount.current = count;
  }, [count]);

  useEffect(() => {
    gsap.to(timePillRef.current, {
      xPercent: time * 100,
      duration: 0.5,
      ease: "back.out(1.6)",
      overwrite: true,
    });
  }, [time]);

  useEffect(() => {
    animateText(statusRef.current);
    animateText(goTextRef.current);
  }, [stored, count, time]);

  useEffect(() => () => timeline.current?.kill(), []);

  const changeCount = (value) => {
    if (stored || busy.current) return;
    setCount(Math.max(1, Math.min(5, value)));
  };

  const toggleStorage = () => {
    if (busy.current) return;

    if (stored) {
      setStored(false);
      return;
    }

    busy.current = true;

    timeline.current = gsap
      .timeline({
        onComplete: () => {
          busy.current = false;
        },
      })
      .fromTo(progressRef.current, { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.8, ease: "power2.inOut" })
      .call(() => setStored(true))
      .to(progressRef.current, { opacity: 0, duration: 0.3 });
  };

  const description = `Store ${count} ${count === 1 ? "bag" : "bags"} until ${times[time]}`;

  return (
    <main className={styles.stage}>
      <section className={`${styles.card} ${stored ? styles.stored : ""}`}>
        <header className={styles.head}>
          <div className={styles.what}>
            <strong>Bag storage</strong>
            <span>Hotel Brisa, front desk</span>
          </div>
          <span
            className={styles.pill}
            ref={statusRef}
          >
            {stored ? "Stored" : "Free today"}
          </span>
        </header>

        <div className={styles.bags}>
          <div
            className={styles.shelf}
            aria-hidden='true'
          >
            {shapes.concat(shapes.slice(0, 2)).map((shape, i) => (
              <svg
                className={styles.bag}
                viewBox='0 0 24 30'
                key={i}
                ref={(el) => (bagRefs.current[i] = el)}
              >
                <path d={shape} />
              </svg>
            ))}
          </div>

          <div className={styles.step}>
            <button
              type='button'
              aria-label='One bag fewer'
              disabled={stored || count <= 1}
              onClick={() => changeCount(count - 1)}
            >
              <svg viewBox='0 0 16 16'>
                <path d='M4 8h8' />
              </svg>
            </button>
            <span ref={countRef}>{count}</span>
            <button
              type='button'
              aria-label='One bag more'
              disabled={stored || count >= 5}
              onClick={() => changeCount(count + 1)}
            >
              <svg viewBox='0 0 16 16'>
                <path d='M4 8h8M8 4v8' />
              </svg>
            </button>
          </div>
        </div>

        <div className={styles.times}>
          <i
            className={styles.timePill}
            ref={timePillRef}
          />
          {times.map((item, i) => (
            <button
              type='button'
              key={item}
              aria-checked={time === i}
              role='radio'
              disabled={stored}
              onClick={() => setTime(i)}
            >
              {item}
            </button>
          ))}
        </div>

        <button
          type='button'
          className={styles.go}
          disabled={busy.current}
          onClick={toggleStorage}
        >
          <i
            className={styles.progress}
            ref={progressRef}
          />
          <span ref={goTextRef}>{stored ? `Tag B-204, collect by ${times[time]}` : description}</span>
        </button>
      </section>
    </main>
  );
}
