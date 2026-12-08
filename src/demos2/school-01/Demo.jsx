/* src/demos2/school-01/Demo.jsx */

"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const pupils = ["Ada Jones", "Tom Baker", "Mei Sato", "Zoe Klein", "Omar Haddad"];
const statuses = ["here", "late", "away"];
const labels = { here: "Here", late: "Late", away: "Away" };

export default function Demo() {
  const cardRef = useRef(null);
  const rowsRef = useRef([]);
  const countRefs = useRef({});
  const barRefs = useRef({});
  const statesRef = useRef(pupils.map(() => ""));
  const segmentRefs = useRef([]);
  const allRef = useRef(null);
  const liveRef = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(cardRef.current, {
        opacity: 0,
        y: 16,
        duration: 0.7,
        ease: "power2.out",
        clearProps: "all",
      });

      gsap.from(rowsRef.current.filter(Boolean), {
        opacity: 0,
        y: 8,
        duration: 0.45,
        stagger: 0.06,
        delay: 0.15,
        ease: "power2.out",
        clearProps: "all",
      });
    }, cardRef);

    return () => ctx.revert();
  }, []);

  function updateSummary() {
    const counts = { here: 0, late: 0, away: 0, none: 0 };
    statesRef.current.forEach((v) => counts[v || "none"]++);

    Object.keys(counts).forEach((key) => {
      const el = countRefs.current[key];
      const bar = barRefs.current[key];
      const value = counts[key];

      if (el) {
        const current = Number(el.textContent);
        gsap.to(
          { value: current },
          {
            value,
            duration: 0.45,
            ease: "power2.out",
            onUpdate() {
              el.textContent = Math.round(this.targets()[0].value);
            },
          },
        );
      }

      if (bar) {
        if (value) bar.style.display = "";
        gsap.to(bar, {
          flexGrow: value,
          duration: 0.6,
          ease: "back.out(1.4)",
          onComplete: () => {
            if (!counts[key]) bar.style.display = "none";
          },
        });
      }
    });
  }

  function mark(index, status) {
    if (statesRef.current[index] === status) return;

    statesRef.current[index] = status;
    const segment = segmentRefs.current[index];
    const button = segment?.querySelector(`[data-status="${status}"]`);
    const thumb = segment?.querySelector("i");

    segment.dataset.state = status;
    segment.querySelectorAll("button").forEach((el) => {
      el.setAttribute("aria-checked", String(el.dataset.status === status));
    });

    const x = button.offsetLeft - 2;
    gsap.to(thumb, {
      x,
      opacity: 1,
      backgroundColor: `var(--${status})`,
      duration: 0.45,
      ease: "back.out(1.7)",
      overwrite: true,
    });

    updateSummary();
    liveRef.current.textContent = `${pupils[index]}: ${labels[status]}.`;
  }

  function markAll() {
    const todo = statesRef.current.map((status, index) => (status ? -1 : index)).filter((index) => index >= 0);

    gsap.fromTo(allRef.current, { scale: 0.96 }, { scale: 1, duration: 0.45, ease: "elastic.out(1.2,0.5)" });

    todo.forEach((index, i) => {
      gsap.delayedCall(i * 0.07, () => mark(index, "here"));
    });

    liveRef.current.textContent = `${todo.length} marked here.`;
  }

  return (
    <main className={styles.stage}>
      <section
        ref={cardRef}
        className={styles.card}
        aria-label='Class attendance'
      >
        <header className={styles.head}>
          <div className={styles.heading}>
            <strong>Year 4B roll call</strong>
            <span>Wednesday morning</span>
          </div>
          <button
            ref={allRef}
            className={styles.all}
            type='button'
            onClick={markAll}
          >
            Mark all here
          </button>
        </header>

        <div className={styles.summary}>
          <div className={styles.bar}>
            {statuses.map((key) => (
              <i
                key={key}
                ref={(el) => {
                  barRefs.current[key] = el;
                }}
                className={`${styles.barPart} ${styles[key]}`}
              />
            ))}
            <i
              ref={(el) => {
                barRefs.current.none = el;
              }}
              className={`${styles.barPart} ${styles.none}`}
            />
          </div>

          <div className={styles.counts}>
            {statuses.map((key) => (
              <span
                key={key}
                className={styles[key]}
              >
                <b
                  ref={(el) => {
                    countRefs.current[key] = el;
                  }}
                >
                  0
                </b>{" "}
                {key}
              </span>
            ))}
            <span className={styles.toMark}>
              <b
                ref={(el) => {
                  countRefs.current.none = el;
                }}
              >
                5
              </b>{" "}
              to mark
            </span>
          </div>
        </div>

        <ul className={styles.list}>
          {pupils.map((name, index) => (
            <li
              key={name}
              ref={(el) => {
                rowsRef.current[index] = el;
              }}
              className={styles.pupil}
            >
              <strong>{name}</strong>
              <div
                ref={(el) => {
                  segmentRefs.current[index] = el;
                }}
                className={styles.segment}
                role='radiogroup'
                aria-label={name}
              >
                <i />
                {statuses.map((status) => (
                  <button
                    key={status}
                    type='button'
                    role='radio'
                    aria-checked='false'
                    data-status={status}
                    onClick={() => mark(index, status)}
                  >
                    {labels[status]}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </section>
      <span
        ref={liveRef}
        className={styles.live}
        aria-live='polite'
      />
    </main>
  );
}
