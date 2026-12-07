/* src/demos/widget-08-trip/Demo.jsx */

"use client";

import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const TRIP = 1240;
const PRICES = { essential: 29, complete: 49 };
const COVERAGE = {
  essential: [2000, 50000, 0],
  complete: [5000, 250000, 1500],
};

const money = (value) => Math.round(value).toLocaleString("en-US");

export default function Demo() {
  const cardRef = useRef(null);
  const knobRef = useRef(null);
  const pillRef = useRef(null);
  const shieldTickRef = useRef(null);
  const coverRefs = useRef([]);
  const dotRefs = useRef([]);
  const tickRefs = useRef([]);
  const sumRefs = useRef([]);
  const extraRef = useRef(null);
  const totalRef = useRef(null);
  const planRefs = useRef([]);
  const firstRender = useRef(true);
  const [on, setOn] = useState(false);
  const [plan, setPlan] = useState("essential");
  const coverCounters = useRef([]);
  const totalCounter = useRef({ value: 1240 });

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set(shieldTickRef.current, {
        strokeDasharray: 16,
        strokeDashoffset: 16,
      });

      gsap.set(tickRefs.current, {
        strokeDasharray: 16,
        strokeDashoffset: 16,
      });
      gsap.set(knobRef.current, { x: 0 });
      gsap.set(pillRef.current, { xPercent: 0 });
      gsap.set(extraRef.current, { yPercent: 60, opacity: 0 });
    }, cardRef);

    return () => ctx.revert();
  }, []);

  useLayoutEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    const quick = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = quick ? 0 : 0.7;
    const price = PRICES[plan];
    const amounts = COVERAGE[plan];

    gsap.to(knobRef.current, {
      x: on ? 18 : 0,
      duration: quick ? 0 : 0.42,
      ease: "back.out(1.8)",
      overwrite: true,
    });
    gsap.to(pillRef.current, {
      xPercent: plan === "complete" ? 100 : 0,
      duration: quick ? 0 : 0.45,
      ease: "back.out(1.5)",
      overwrite: true,
    });
    gsap.to(shieldTickRef.current, {
      strokeDashoffset: on ? 0 : 1,
      duration: quick ? 0 : on ? 0.32 : 0.18,
      delay: on && !quick ? 0.12 : 0,
    });
    amounts.forEach((amount, i) => {
      const cover = coverRefs.current[i];
      const tick = tickRefs.current[i];
      const output = sumRefs.current[i];
      const active = on && (plan === "complete" || i < 2);

      cover.classList.toggle(styles["is-in"], active);

      gsap.to(tick, {
        strokeDashoffset: active ? 0 : 16,
        duration: quick ? 0 : 0.3,
        delay: active && !quick ? i * 0.08 : 0,
        ease: "power2.out",
        overwrite: true,
      });

      const counter = (coverCounters.current[i] ||= {
        value: Number(output.dataset.value || 0),
      });

      gsap.killTweensOf(counter);
      const target = on ? amount : 0;

      if (quick) {
        counter.value = target;
        output.textContent = target ? `$${money(target)}` : "Not covered";
      } else {
        gsap.to(counter, {
          value: target,
          duration,
          delay: i * 0.09,
          ease: "power3.out",
          onUpdate: () => {
            output.textContent = counter.value < 0.5 ? "Not covered" : `$${money(counter.value)}`;
          },
          onComplete: () => {
            output.dataset.value = target;
          },
        });
      }
    });

    const total = totalCounter.current;
    const nextTotal = TRIP + (on ? price : 0);
    gsap.killTweensOf(total);

    if (quick) {
      total.value = nextTotal;
      totalRef.current.textContent = money(nextTotal);
    } else {
      gsap.to(total, {
        value: nextTotal,
        duration,
        ease: "power3.out",
        onUpdate: () => {
          totalRef.current.textContent = money(total.value);
        },
      });
    }

    const extra = extraRef.current;
    const label = `+ $${price} cover`;
    gsap.killTweensOf(extra);

    if (!on) {
      gsap.to(extra, {
        yPercent: 60,
        opacity: 0,
        duration: quick ? 0 : 0.2,
        ease: "power2.in",
      });
    } else if (quick) {
      extra.textContent = label;
      gsap.set(extra, { yPercent: 0, opacity: 1 });
    } else {
      gsap.to(extra, {
        yPercent: -60,
        opacity: 0,
        duration: 0.12,
        onComplete: () => {
          extra.textContent = label;
          gsap.fromTo(
            extra,
            { yPercent: 60, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.34,
              ease: "back.out(2)",
            },
          );
        },
      });
    }
    return () => {
      gsap.killTweensOf([knobRef.current, pillRef.current, shieldTickRef.current, ...dotRefs.current, ...tickRefs.current, ...sumRefs.current, totalRef.current, extra]);
    };
  }, [on, plan]);

  function choosePlan(nextPlan) {
    setPlan(nextPlan);
    setOn(true);
  }

  function handlePlanKey(event, index) {
    const direction = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!direction) return;
    event.preventDefault();
    const next = Math.max(0, Math.min(1, index + direction));
    const name = next === 0 ? "essential" : "complete";
    choosePlan(name);
    planRefs.current[next]?.focus();
  }

  return (
    <main className={styles.stage}>
      <section
        className={`${styles.card} ${on ? styles.on : ""}`}
        ref={cardRef}
        aria-label='Trip protection'
      >
        <header className={styles.head}>
          <span
            className={styles.shield}
            aria-hidden='true'
          >
            <svg viewBox='0 0 20 20'>
              <path
                className={styles.shape}
                d='M10 2.4 16 4.6v4.7c0 3.8-2.5 6.7-6 8.3-3.5-1.6-6-4.5-6-8.3V4.6Z'
              />
              <path
                className={styles.shieldTick}
                ref={shieldTickRef}
                d='m7.3 10.1 2 2 3.5-3.9'
              />
            </svg>
          </span>

          <div className={styles.what}>
            <h1>Trip protection</h1>
            <p>Lisbon, 4 nights</p>
          </div>

          <button
            className={styles.switch}
            type='button'
            role='switch'
            aria-checked={on}
            aria-label='Add trip protection'
            onClick={() => setOn((value) => !value)}
          >
            <span ref={knobRef} />
          </button>
        </header>

        <div
          className={styles.plans}
          role='radiogroup'
          aria-label='Plan'
        >
          <span
            className={styles.pill}
            ref={pillRef}
            aria-hidden='true'
          />
          {["essential", "complete"].map((name, i) => (
            <button
              key={name}
              ref={(el) => {
                planRefs.current[i] = el;
              }}
              className={plan === name ? styles.active : ""}
              type='button'
              role='radio'
              aria-checked={plan === name}
              tabIndex={plan === name ? 0 : -1}
              onClick={() => choosePlan(name)}
              onKeyDown={(event) => handlePlanKey(event, i)}
            >
              {name === "essential" ? "Essential" : "Complete"}
              <i>${PRICES[name]}</i>
            </button>
          ))}
        </div>

        <ul className={styles.covers}>
          {["Cancellation", "Medical", "Baggage"].map((name, i) => (
            <li
              key={name}
              ref={(el) => {
                coverRefs.current[i] = el;
              }}
            >
              <span
                className={styles.dot}
                ref={(el) => {
                  dotRefs.current[i] = el;
                }}
              >
                <svg
                  viewBox='0 0 18 18'
                  aria-hidden='true'
                >
                  <path
                    ref={(el) => {
                      tickRefs.current[i] = el;
                    }}
                    d='m5.4 9.3 2.4 2.4 4.8-5.2'
                  />
                </svg>
              </span>
              <span className={styles.coverName}>{name}</span>
              <strong
                className={styles.sum}
                ref={(el) => {
                  sumRefs.current[i] = el;
                }}
                data-value={COVERAGE.essential[i]}
              >
                {COVERAGE.essential[i] ? `$${money(COVERAGE.essential[i])}` : "Not covered"}
              </strong>
            </li>
          ))}
        </ul>

        <footer
          className={styles.foot}
          aria-live='polite'
        >
          <span className={styles.label}>Trip total</span>
          <span className={styles.extra}>
            <b ref={extraRef}>+ $29 cover</b>
          </span>
          <span className={styles.total}>
            $<b ref={totalRef}>1,240</b>
          </span>
        </footer>
      </section>
    </main>
  );
}
