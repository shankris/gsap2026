/* src/demos/timer-01-sleep/Demo.jsx */

"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const SNAP = 0.25;
const ENOUGH = 7;
const CENTER = 110;
const RADIUS = 86;

const wrap = (h) => ((h % 24) + 24) % 24;
const duration = (bed, wake) => wrap(wake - bed) || 24;

const point = (hour, radius = RADIUS) => {
  const angle = (hour / 24) * Math.PI * 2 - Math.PI / 2;

  return {
    x: Number((CENTER + Math.cos(angle) * radius).toFixed(3)),
    y: Number((CENTER + Math.sin(angle) * radius).toFixed(3)),
  };
};

function formatTime(hour) {
  const minutes = Math.round(wrap(hour) * 60) % 1440;
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

function getArc(bed, wake) {
  const a = point(bed);
  const b = point(wake);
  const hours = duration(bed, wake);

  if (hours === 24) {
    const mid = point(wrap(bed + 12));
    return `M${a.x} ${a.y} A${RADIUS} ${RADIUS} 0 1 1 ${mid.x} ${mid.y} A${RADIUS} ${RADIUS} 0 1 1 ${a.x} ${a.y}`;
  }

  return `M${a.x} ${a.y} A${RADIUS} ${RADIUS} 0 ${hours > 12 ? 1 : 0} 1 ${b.x} ${b.y}`;
}

const ticks = Array.from({ length: 24 }, (_, hour) => {
  const a = point(hour, 68);
  const b = point(hour, hour % 6 === 0 ? 62 : 65);

  return {
    hour,
    path: `M${a.x} ${a.y} L${b.x} ${b.y}`,
    label: point(hour, 52),
  };
});

export default function Demo() {
  const cardRef = useRef(null);
  const svgRef = useRef(null);
  const arcRef = useRef(null);
  const bedKnobRef = useRef(null);
  const wakeKnobRef = useRef(null);
  const bedDotRef = useRef(null);
  const wakeDotRef = useRef(null);
  const liveRef = useRef(null);
  const dragRef = useRef(null);
  const visualRef = useRef({ bed: 23, wake: 7 });

  const [bed, setBed] = useState(23);
  const [wake, setWake] = useState(7);

  const hours = duration(bed, wake);
  const short = hours < ENOUGH;
  const status = short ? "A little short" : hours > 9.5 ? "A long night" : "Well rested";
  const wholeHours = Math.floor(hours);
  const minutes = Math.round((hours - wholeHours) * 60);

  function draw() {
    const { bed: b, wake: w } = visualRef.current;
    const bedPoint = point(b);
    const wakePoint = point(w);

    if (arcRef.current) {
      arcRef.current.setAttribute("d", getArc(b, w));
    }

    if (bedKnobRef.current) {
      bedKnobRef.current.setAttribute("transform", `translate(${bedPoint.x} ${bedPoint.y})`);
    }

    if (wakeKnobRef.current) {
      wakeKnobRef.current.setAttribute("transform", `translate(${wakePoint.x} ${wakePoint.y})`);
    }
  }

  useEffect(() => {
    draw();
  }, []);

  useEffect(() => {
    if (bedKnobRef.current) {
      bedKnobRef.current.setAttribute("aria-valuenow", bed);
      bedKnobRef.current.setAttribute("aria-valuetext", formatTime(bed));
    }
    if (wakeKnobRef.current) {
      wakeKnobRef.current.setAttribute("aria-valuenow", wake);
      wakeKnobRef.current.setAttribute("aria-valuetext", formatTime(wake));
    }
  }, [bed, wake]);

  function setTime(which, value) {
    const next = wrap(Math.round(value / SNAP) * SNAP);
    const current = which === "bed" ? bed : wake;
    if (next === current) return;

    const visual = visualRef.current;
    let target = next;
    const from = visual[which];

    while (target - from > 12) target -= 24;
    while (target - from < -12) target += 24;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      visual[which] = next;
      draw();
    } else {
      gsap.killTweensOf(visual, which);
      gsap.to(visual, {
        [which]: target,
        duration: 0.3,
        ease: "power3.out",
        overwrite: "auto",
        onUpdate: draw,
        onComplete: () => {
          visual[which] = next;
          draw();
        },
      });
    }

    if (which === "bed") setBed(next);
    else setWake(next);
  }

  function hourAt(event) {
    const rect = svgRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    return wrap(((Math.atan2(y, x) + Math.PI / 2) / (Math.PI * 2)) * 24);
  }

  function startDrag(which, event) {
    event.preventDefault();
    dragRef.current = which;
    event.currentTarget.ownerSVGElement.setPointerCapture(event.pointerId);

    const dot = which === "bed" ? bedDotRef.current : wakeDotRef.current;
    gsap.to(dot, {
      attr: { r: 12.5 },
      duration: 0.25,
      ease: "back.out(3)",
    });
  }

  function endDrag() {
    const which = dragRef.current;
    if (!which) return;

    dragRef.current = null;
    const dot = which === "bed" ? bedDotRef.current : wakeDotRef.current;
    gsap.to(dot, { attr: { r: 10.5 }, duration: 0.25 });

    liveRef.current.textContent = `Bedtime ${formatTime(bed)}, wake up ${formatTime(wake)}, ${wholeHours} hours ${minutes} minutes of sleep.`;
  }

  function handleKey(which, event) {
    const direction = ["ArrowRight", "ArrowUp"].includes(event.key) ? 1 : ["ArrowLeft", "ArrowDown"].includes(event.key) ? -1 : 0;

    if (!direction) return;
    event.preventDefault();

    const value = which === "bed" ? bed : wake;
    setTime(which, value + direction * SNAP);
  }

  return (
    <main className={styles.stage}>
      <section
        ref={cardRef}
        className={`${styles.card} ${short ? styles.isShort : ""}`}
        aria-label='Sleep schedule'
      >
        <header className={styles.head}>
          <div className={styles.heading}>
            <strong>Sleep schedule</strong>
            <span>Every night</span>
          </div>
          <span className={styles.pill}>{status}</span>
        </header>

        <div className={styles.dial}>
          <svg
            ref={svgRef}
            viewBox='0 0 220 220'
            className={styles.dial}
            onPointerMove={(e) => {
              if (dragRef.current) {
                setTime(dragRef.current, hourAt(e));
              }
            }}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
          >
            <circle
              className={styles.track}
              cx='110'
              cy='110'
              r='86'
            />

            <g
              className={styles.ticks}
              aria-hidden='true'
            >
              {ticks.map(({ hour, path, label }) => (
                <g key={hour}>
                  <path
                    d={path}
                    className={hour % 6 === 0 ? styles.bigTick : ""}
                  />
                  {hour % 6 === 0 && (
                    <text
                      x={label.x}
                      y={label.y}
                    >
                      {String(hour).padStart(2, "0")}
                    </text>
                  )}
                </g>
              ))}
            </g>

            <path
              ref={arcRef}
              className={styles.arc}
            />

            <g
              ref={bedKnobRef}
              className={styles.knob}
              role='slider'
              tabIndex='0'
              aria-label='Bedtime'
              aria-valuemin='0'
              aria-valuemax='24'
              onPointerDown={(e) => startDrag("bed", e)}
              onKeyDown={(e) => handleKey("bed", e)}
            >
              <circle
                r='15'
                className={styles.hit}
              />
              <circle
                ref={bedDotRef}
                r='10.5'
                className={styles.dot}
              />
              <path
                className={styles.icon}
                d='M2.4 -4.6A5.2 5.2 0 1 0 4.7 2.6A4.2 4.2 0 0 1 2.4 -4.6Z'
              />
            </g>

            <g
              ref={wakeKnobRef}
              className={styles.knob}
              role='slider'
              tabIndex='0'
              aria-label='Wake-up time'
              aria-valuemin='0'
              aria-valuemax='24'
              onPointerDown={(e) => startDrag("wake", e)}
              onKeyDown={(e) => handleKey("wake", e)}
            >
              <circle
                r='15'
                className={styles.hit}
              />
              <circle
                ref={wakeDotRef}
                r='10.5'
                className={styles.dot}
              />
              <circle
                r='2.6'
                className={styles.icon}
              />
              <path
                className={styles.rays}
                d='M0 -5.8v1.4M0 4.4v1.4M-5.8 0h1.4M4.4 0h1.4M-4.1 -4.1l1 1M3.1 3.1l1 1M-4.1 4.1l1 -1M3.1 -3.1l1 -1'
              />
            </g>

            <rect
              x='0'
              y='0'
              width='220'
              height='220'
              fill='transparent'
              pointerEvents='none'
            />
          </svg>

          <div className={styles.middle}>
            <strong>{wholeHours} h</strong>
            <span>{minutes ? `${minutes} min of sleep` : "of sleep"}</span>
          </div>
        </div>

        <dl className={styles.times}>
          <div>
            <dt>Bedtime</dt>
            <dd>{formatTime(bed)}</dd>
          </div>
          <div>
            <dt>Wake up</dt>
            <dd>{formatTime(wake)}</dd>
          </div>
        </dl>
      </section>

      <span
        ref={liveRef}
        className={styles.live}
        aria-live='polite'
      />
    </main>
  );
}
