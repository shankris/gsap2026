/* src/demos/recent-01/Demo.jsx */

"use client";

import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const paints = [
  { id: "moss", name: "Moss", code: "118" },
  { id: "clay", name: "Clay", code: "204" },
  { id: "ink", name: "Ink", code: "009" },
  { id: "chalk", name: "Chalk", code: "001" },
  { id: "plum", name: "Plum", code: "311" },
  { id: "rust", name: "Rust", code: "207" },
];

export default function Demo() {
  const rowRef = useRef(null);
  const exitRef = useRef(null);
  const tileRefs = useRef(new Map());
  const positionsRef = useRef(null);
  const emptyRef = useRef(null);
  const leadRef = useRef(null);
  const [recent, setRecent] = useState(paints.slice(0, 2));
  const [clearing, setClearing] = useState(false);

  useLayoutEffect(() => {
    gsap.to(emptyRef.current, {
      opacity: recent.length ? 0 : 1,
      duration: 0.4,
      delay: recent.length ? 0 : 0.25,
      overwrite: true,
    });

    const previous = positionsRef.current;
    if (!previous) return;

    recent.forEach((paint, index) => {
      const el = tileRefs.current.get(paint.id);
      if (!el) return;

      const before = previous.get(paint.id);

      if (!before) {
        gsap.fromTo(el, { opacity: 0, x: -28, scale: 0.6 }, { opacity: 1, x: 0, scale: 1, duration: 0.65, ease: "back.out(1.8)" });
        return;
      }

      const after = el.getBoundingClientRect();
      const dx = before.left - after.left;
      const dy = before.top - after.top;

      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;

      if (paint.id === leadRef.current) {
        gsap.fromTo(
          el,
          { x: dx, zIndex: 2 },
          {
            keyframes: {
              x: [dx, dx * 0.5, 0],
              y: [0, -14, 0],
              scale: [1, 1.08, 1],
            },
            duration: 0.7,
            ease: "power2.inOut",
            onComplete: () => gsap.set(el, { clearProps: "zIndex" }),
          },
        );
      } else {
        gsap.fromTo(el, { x: dx }, { x: 0, duration: 0.55, delay: 0.03 * index, ease: "back.out(1.4)" });
      }
    });

    positionsRef.current = null;
    leadRef.current = null;
  }, [recent]);

  function view(paint) {
    if (clearing) return;

    const current = recent[0];

    if (current?.id === paint.id) {
      const el = tileRefs.current.get(paint.id);
      if (el) gsap.fromTo(el, { scale: 1.08 }, { scale: 1, duration: 0.5, ease: "back.out(3)", overwrite: true });
      return;
    }

    const row = rowRef.current;
    const oldRects = new Map([...row.children].map((el) => [el.dataset.paint, el.getBoundingClientRect()]));

    const existed = recent.some((item) => item.id === paint.id);
    const next = [paint, ...recent.filter((item) => item.id !== paint.id)].slice(0, 4);
    const removed = recent.length === 4 && !existed ? recent[3] : null;

    if (removed) {
      const el = tileRefs.current.get(removed.id);
      const rect = oldRects.get(removed.id);
      const rowRect = row.getBoundingClientRect();

      if (el && rect) {
        const clone = el.cloneNode(true);
        Object.assign(clone.style, {
          position: "absolute",
          left: `${rect.left - rowRect.left}px`,
          top: `${rect.top - rowRect.top}px`,
          width: `${rect.width}px`,
          height: `${rect.height}px`,
        });
        exitRef.current.appendChild(clone);
        gsap.to(clone, {
          opacity: 0,
          scale: 0.7,
          y: 10,
          duration: 0.35,
          ease: "power2.in",
          onComplete: () => clone.remove(),
        });
      }
    }

    positionsRef.current = oldRects;
    leadRef.current = existed ? paint.id : null;
    setRecent(next);
  }

  function clear() {
    if (!recent.length || clearing) return;

    setClearing(true);
    gsap.to([...rowRef.current.children], {
      opacity: 0,
      y: 10,
      scale: 0.85,
      duration: 0.25,
      stagger: 0.04,
      ease: "power2.in",
      onComplete: () => {
        setRecent([]);
        setClearing(false);
      },
    });
  }

  return (
    <main className={styles.stage}>
      <section
        className={styles.rv}
        aria-label='Recently viewed'
      >
        <header className={styles.head}>
          <strong>Recently viewed</strong>
          <button
            type='button'
            className={styles.clear}
            onClick={clear}
            disabled={!recent.length || clearing}
          >
            Clear
          </button>
        </header>

        <div className={styles.strip}>
          <ul
            ref={rowRef}
            className={styles.row}
            aria-live='polite'
          >
            {recent.map((paint) => (
              <li
                key={paint.id}
                data-paint={paint.id}
                ref={(el) => {
                  if (el) tileRefs.current.set(paint.id, el);
                  else tileRefs.current.delete(paint.id);
                }}
                className={styles.tile}
              >
                <span className={`${styles.chip} ${styles[paint.id]}`} />
                <span className={styles.name}>
                  {paint.name} <i>{paint.code}</i>
                </span>
              </li>
            ))}
          </ul>

          <div
            ref={exitRef}
            className={styles.exitLayer}
            aria-hidden='true'
          />

          <p
            ref={emptyRef}
            className={styles.empty}
          >
            Colours you open will wait here
          </p>
        </div>

        <div
          className={styles.shelf}
          role='group'
          aria-label='Open a colour'
        >
          {paints.map((paint) => (
            <button
              key={paint.id}
              type='button'
              className={`${styles.open} ${styles[paint.id]} ${recent[0]?.id === paint.id ? styles.isLast : ""}`}
              onClick={() => view(paint)}
              disabled={clearing}
              aria-label={`Open ${paint.name} ${paint.code}`}
            >
              <i />
              <span>{paint.name}</span>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
