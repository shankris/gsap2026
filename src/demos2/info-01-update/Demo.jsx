/* src/demos2/info-01-update/Demo.jsx */

"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const qr = Array.from({ length: 625 }, (_, i) => {
  const x = i % 25;
  const y = Math.floor(i / 25);
  const finder = (ox, oy) => {
    const dx = x - ox,
      dy = y - oy;
    if (dx < 0 || dy < 0 || dx > 6 || dy > 6) return null;
    return dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4);
  };
  const eye = finder(0, 0) ?? finder(18, 0) ?? finder(0, 18);
  return eye ?? (x * 17 + y * 31 + x * y * 7) % 11 < 5;
});

export default function Demo() {
  const passRef = useRef(null);
  const arcRef = useRef(null);
  const planeRef = useRef(null);
  const stubRef = useRef(null);
  const statusRef = useRef(null);
  const boardRef = useRef(null);
  const gateFaceRef = useRef(null);
  const gateRef = useRef(null);
  const saveRef = useRef(null);
  const savedRef = useRef(null);
  const pillRef = useRef(null);
  const tickRef = useRef(null);
  const flashRef = useRef(null);
  const countdownRef = useRef(null);

  const state = useRef({ saved: false, torn: false, gate: false });

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const arc = arcRef.current;
      const plane = planeRef.current;
      const length = arc.getTotalLength();
      const flight = { progress: 0 };

      const placePlane = () => {
        const p = Math.max(0.001, flight.progress);
        const point = arc.getPointAtLength(p * length);
        const next = arc.getPointAtLength(Math.min(length, p * length + 0.5));
        const angle = (Math.atan2(next.y - point.y, next.x - point.x) * 180) / Math.PI;

        plane.setAttribute("transform", `translate(${point.x} ${point.y}) rotate(${angle})`);
        arc.style.strokeDashoffset = 1 - flight.progress;
      };

      gsap
        .timeline({ delay: 0.65 })
        .call(() => rollCountdown("24"))
        .call(() => rollCountdown("23"), null, 1.25)
        .call(changeGate, null, 2.15);

      gsap.set(arc, { strokeDasharray: "1 1", strokeDashoffset: 1 });
      gsap.set(plane, { autoAlpha: 0 });
      gsap.from(passRef.current, {
        opacity: 0,
        y: 18,
        duration: 0.7,
        ease: "power3.out",
      });

      gsap.set(plane, { autoAlpha: 1 });
      gsap.to(flight, {
        progress: 1,
        duration: 2.2,
        delay: 0.35,
        ease: "power2.inOut",
        onUpdate: placePlane,
      });
    }, passRef);

    return () => ctx.revert();
  }, []);

  function rollCountdown(value) {
    const el = countdownRef.current;
    const current = el.querySelector(`.${styles.countdownNumber}`);
    const next = document.createElement("span");

    next.className = styles.countdownNumber;
    next.textContent = value;
    el.appendChild(next);

    gsap
      .timeline()
      .to(
        current,
        {
          yPercent: -110,
          autoAlpha: 0,
          duration: 0.45,
          ease: "power2.in",
        },
        0,
      )
      .fromTo(
        next,
        {
          yPercent: 110,
          autoAlpha: 0,
        },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.55,
          ease: "back.out(1.5)",
        },
        0,
      )
      .call(() => current.remove(), null, 0.56);
  }

  function changeGate() {
    const next = !state.current.gate;
    state.current.gate = next;

    const from = next ? boardRef.current : gateFaceRef.current;
    const to = next ? gateFaceRef.current : boardRef.current;

    gsap
      .timeline()
      .to(from, {
        yPercent: -100,
        autoAlpha: 0,
        duration: 0.3,
        ease: "power2.in",
      })
      .set(to, { yPercent: 100 })
      .to(
        to,
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.5,
          ease: "back.out(1.5)",
        },
        "-=0.08",
      );

    gsap.to(flashRef.current, {
      opacity: 0.8,
      duration: 0.2,
      yoyo: true,
      repeat: 1,
    });

    gsap.to(gateRef.current, {
      y: -5,
      opacity: 0,
      duration: 0.2,
      onComplete: () => {
        gateRef.current.textContent = next ? "B22" : "B14";
        gsap.to(gateRef.current, {
          y: 0,
          opacity: 1,
          duration: 0.35,
          ease: "back.out(1.7)",
          onStart: () => gateRef.current.classList.toggle(styles.newGate, next),
        });
      },
    });
  }

  function toggleSave(event) {
    event.stopPropagation();
    const next = !state.current.saved;
    state.current.saved = next;

    gsap
      .timeline()
      .to(pillRef.current, {
        scale: 0.95,
        duration: 0.12,
        ease: "power2.out",
      })
      .to(pillRef.current, {
        scale: 1,
        duration: 0.55,
        ease: "elastic.out(1,0.5)",
      })
      .to(
        saveRef.current,
        {
          autoAlpha: next ? 0 : 1,
          y: next ? -6 : 0,
          duration: 0.2,
        },
        0.08,
      )
      .to(
        savedRef.current,
        {
          autoAlpha: next ? 1 : 0,
          y: next ? 0 : 6,
          duration: 0.35,
          ease: "back.out(2)",
        },
        0.2,
      )
      .to(
        pillRef.current,
        {
          backgroundColor: next ? "#0e7c6b" : "#15140f",
          duration: 0.3,
        },
        0.1,
      )
      .fromTo(
        tickRef.current,
        {
          strokeDashoffset: 1,
        },
        {
          strokeDashoffset: next ? 0 : 1,
          duration: 0.4,
        },
        0.25,
      );
  }

  function toggleTear() {
    const next = !state.current.torn;
    state.current.torn = next;

    gsap.killTweensOf(stubRef.current);

    if (next) {
      gsap
        .timeline()
        .to(stubRef.current, {
          rotation: -1.2,
          x: -1,
          duration: 0.12,
        })
        .to(stubRef.current, {
          rotation: 7,
          y: "1.1em",
          duration: 0.9,
          ease: "elastic.out(1,0.5)",
        });
    } else {
      gsap.to(stubRef.current, {
        rotation: 0,
        x: 0,
        y: 0,
        duration: 0.8,
        ease: "elastic.out(1,0.5)",
      });
    }
  }

  return (
    <main className={styles.stage}>
      <section
        ref={passRef}
        className={styles.pass}
        aria-label='Aurel Air boarding pass'
      >
        <div className={styles.main}>
          <header className={styles.head}>
            <span className={styles.brand}>
              <svg
                viewBox='0 0 20 20'
                aria-hidden='true'
              >
                <path d='M3 13.5 17 6.5M6.5 15.5l4-7.5' />
              </svg>
              Aurel Air
            </span>
            <span className={styles.headLabel}>Boarding pass</span>
          </header>

          <div className={styles.route}>
            <div className={styles.port}>
              <strong>LIS</strong>
              <span>Lisbon · 07:40</span>
            </div>

            <svg
              className={styles.arc}
              viewBox='0 0 200 64'
              aria-hidden='true'
            >
              <path
                className={styles.arcBase}
                d='M10 54 Q100 -14 190 54'
              />
              <path
                ref={arcRef}
                className={styles.arcDone}
                d='M10 54 Q100 -14 190 54'
                pathLength='1'
              />
              <circle
                cx='10'
                cy='54'
                r='2.6'
              />
              <circle
                cx='190'
                cy='54'
                r='2.6'
              />
              <g ref={planeRef}>
                <path
                  className={styles.plane}
                  d='M-7 0.9 L-2 0.9 L-4.2 6 L-2.3 6 L2.6 0.9 L6.6 0.9 Q8.4 0.9 8.4 0 Q8.4 -0.9 6.6 -0.9 L2.6 -0.9 L-2.3 -6 L-4.2 -6 L-2 -0.9 L-7 -0.9 L-8.6 -3 L-9.8 -3 L-8.8 0 L-9.8 3 L-8.6 3 Z'
                />
              </g>
            </svg>

            <div className={`${styles.port} ${styles.to}`}>
              <strong>CPH</strong>
              <span>Copenhagen · 12:15</span>
            </div>
          </div>

          <dl className={styles.details}>
            <div>
              <dt>Passenger</dt>
              <dd>Mira Costa</dd>
            </div>
            <div>
              <dt>Flight</dt>
              <dd className={styles.mono}>AU 482</dd>
            </div>
            <div>
              <dt>Gate</dt>
              <dd
                ref={gateRef}
                className={styles.mono}
              >
                B14
              </dd>
            </div>
            <div>
              <dt>Seat</dt>
              <dd className={styles.mono}>17A</dd>
            </div>
            <div>
              <dt>Boarding</dt>
              <dd className={styles.mono}>07:05</dd>
            </div>
            <div>
              <dt>Group</dt>
              <dd className={styles.mono}>2</dd>
            </div>
          </dl>

          <button
            ref={statusRef}
            className={styles.status}
            type='button'
            onClick={changeGate}
          >
            <span
              ref={flashRef}
              className={styles.flash}
            />
            <span
              ref={boardRef}
              className={styles.statusFace}
            >
              <svg
                viewBox='0 0 20 20'
                aria-hidden='true'
              >
                <circle
                  cx='10'
                  cy='10'
                  r='7'
                />
                <path d='M10 6v4.2l2.8 1.7' />
              </svg>
              <span>
                Boarding in
                <b
                  ref={countdownRef}
                  className={`${styles.mono} ${styles.countdown}`}
                >
                  <span className={styles.countdownNumber}>25</span>
                </b>
                min
              </span>
            </span>
            <span
              ref={gateFaceRef}
              className={`${styles.statusFace} ${styles.gateFace}`}
            >
              <svg
                viewBox='0 0 20 20'
                aria-hidden='true'
              >
                <path d='M10 3.2 17.4 16H2.6z' />
                <path d='M10 8.2v3.6M10 13.6v.1' />
              </svg>
              <span>
                Gate change <s className={styles.mono}>B14</s>
                <b className={styles.mono}>B22</b>
              </span>
            </span>
          </button>
        </div>

        <div
          ref={stubRef}
          className={styles.stub}
          role='button'
          tabIndex={0}
          aria-label='Tear off the boarding pass stub'
          onClick={toggleTear}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              toggleTear();
            }
          }}
        >
          <svg
            className={styles.qr}
            viewBox='0 0 25 25'
            shapeRendering='crispEdges'
            aria-hidden='true'
          >
            {qr.map(
              (filled, i) =>
                filled && (
                  <rect
                    key={i}
                    x={i % 25}
                    y={Math.floor(i / 25)}
                    width='1'
                    height='1'
                  />
                ),
            )}
          </svg>

          <div className={styles.stubSide}>
            <p className={styles.stubLine}>
              <span className={styles.mono}>AU 482</span> · Seat <span className={styles.mono}>17A</span>
            </p>
            <p className={styles.stubNote}>Scan at the gate</p>
            <button
              ref={pillRef}
              className={styles.save}
              type='button'
              onClick={toggleSave}
            >
              <span
                ref={saveRef}
                className={styles.saveFace}
              >
                <svg
                  viewBox='0 0 20 20'
                  aria-hidden='true'
                >
                  <rect
                    x='6'
                    y='2.5'
                    width='8'
                    height='15'
                    rx='2'
                  />
                  <path d='M9 14.8h2' />
                </svg>
                Save to phone
              </span>
              <span
                ref={savedRef}
                className={styles.savedFace}
              >
                <svg
                  viewBox='0 0 20 20'
                  aria-hidden='true'
                >
                  <path
                    ref={tickRef}
                    className={styles.tick}
                    d='M5 10.4 8.4 13.6 15 6.6'
                  />
                </svg>
                Saved
              </span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
