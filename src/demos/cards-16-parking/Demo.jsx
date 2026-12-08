/* src/demos/cards-16-parking/Demo.jsx */

"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const names = ["Roof", "P3", "P2", "P1"];

const initialParking = [
  [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0],
  [1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1],
  [1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1],
  [1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1],
];

const charging = [[], [9, 10], [13, 14], [1, 2, 11, 12]];

function RollingNumber({ value }) {
  const [display, setDisplay] = useState(value);
  const counter = useRef({ value });

  useEffect(() => {
    gsap.to(counter.current, {
      value,
      duration: 0.55,
      ease: "power2.out",
      onUpdate: () => setDisplay(Math.round(counter.current.value)),
    });
  }, [value]);

  return <>{display}</>;
}

export default function Demo() {
  const [level, setLevel] = useState(2);
  const [parking, setParking] = useState(initialParking);
  const [selected, setSelected] = useState(13);

  const [reserved, setReserved] = useState({});

  const [hold, setHold] = useState(0);
  const thumbRef = useRef(null);
  const carRefs = useRef({});
  const previousRef = useRef(initialParking);

  const freeCounts = parking.map((row) => row.filter((v) => !v).length);
  const totalFree = freeCounts.reduce((a, b) => a + b, 0);
  const occupied = parking[level];

  useEffect(() => {
    gsap.to(thumbRef.current, {
      y: level * 38,
      duration: 0.55,
      ease: "elastic.out(1, 0.72)",
    });
  }, [level]);

  useEffect(() => {
    parking.forEach((row, l) =>
      row.forEach((taken, i) => {
        const car = carRefs.current[`${l}-${i}`];
        if (!car) return;

        const wasTaken = previousRef.current[l][i];

        if (taken && !wasTaken) {
          gsap.fromTo(
            car,
            { autoAlpha: 0, scale: 0.55, y: 5 },
            {
              autoAlpha: 1,
              scale: 1,
              y: 0,
              duration: 0.55,
              ease: "back.out(1.7)",
            },
          );
        } else if (!taken && wasTaken) {
          gsap.to(car, {
            autoAlpha: 0,
            scale: 0.55,
            y: -5,
            duration: 0.35,
            ease: "power2.in",
          });
        }
      }),
    );

    previousRef.current = parking.map((row) => [...row]);
  }, [parking]);

  // Simulated live arrivals and departures.
  useEffect(() => {
    const timer = setInterval(() => {
      setParking((previous) => {
        const next = previous.map((row) => [...row]);
        const l = Math.floor(Math.random() * 4);
        const available = next[l].map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
        const taken = next[l].map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
        const choices = Math.random() > 0.5 ? available : taken;

        if (choices.length) {
          const spot = choices[Math.floor(Math.random() * choices.length)];
          next[l][spot] = next[l][spot] ? 0 : 1;
        }

        return next;
      });
    }, 1600);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (selected && occupied[selected - 1]) setSelected(null);
  }, [parking, level, selected, occupied]);

  useEffect(() => {
    if (!hold) return;
    const timer = setInterval(() => {
      setHold((value) => Math.max(0, value - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [hold > 0]);

  const chooseLevel = (index) => {
    setLevel(index);
    setSelected(null);
    setHold(0);
  };

  const reserve = () => {
    if (!selected || hold > 0) return;

    const key = `${level}-${selected}`;
    setReserved((previous) => ({ ...previous, [key]: true }));
    setHold(900);
  };

  const time = `${Math.floor(hold / 60)}:${String(hold % 60).padStart(2, "0")}`;

  return (
    <main className={styles.stage}>
      <section className={styles.card}>
        <span className={styles.edge} />

        <header className={styles.head}>
          <span className={styles.badge}>
            <svg viewBox='0 0 24 24'>
              <rect
                x='4.2'
                y='4.2'
                width='15.6'
                height='15.6'
                rx='4.4'
              />
              <path d='M10 16.4V7.8h3.1a2.55 2.55 0 0 1 0 5.1H10' />
            </svg>
          </span>

          <div className={styles.headTxt}>
            <p className={styles.brand}>Bayline · Garages</p>
            <h1 className={styles.title}>Harbour St. Garage</h1>
            <p className={styles.sub}>
              <RollingNumber value={totalFree} /> of 80 spaces free
            </p>
          </div>

          <span className={styles.live}>
            <svg viewBox='0 0 16 16'>
              <path d='M2 8h2.4l1.5-3.2 2.4 6.4 1.6-3.2H14' />
            </svg>
            Live
          </span>
        </header>

        <div className={styles.levels}>
          <span
            className={styles.thumb}
            ref={thumbRef}
          />
          {names.map((name, i) => (
            <button
              className={`${styles.level} ${level === i ? styles.active : ""}`}
              key={name}
              onClick={() => chooseLevel(i)}
              type='button'
            >
              <span className={styles.levelName}>{name}</span>
              <span className={styles.bar}>
                <span className={`${styles.fill} ${styles[`fill${i}`]}`} />
              </span>
              <span className={styles.free}>
                <RollingNumber value={freeCounts[i]} /> free
              </span>
            </button>
          ))}
        </div>

        <div className={styles.plan}>
          <div className={styles.planHead}>
            <span>Level {names[level]}</span>
            <span>{selected ? `Space ${selected} selected` : "Tap a free space"}</span>
          </div>

          <svg
            className={styles.map}
            viewBox='0 0 220 78'
            role='img'
            aria-label={`Parking spaces on level ${names[level]}`}
          >
            <defs>
              <linearGradient
                id='parking-car'
                x1='0'
                y1='0'
                x2='0'
                y2='1'
              >
                <stop
                  offset='0'
                  stopColor='#3a3f4a'
                />
                <stop
                  offset='1'
                  stopColor='#22262e'
                />
              </linearGradient>
            </defs>

            <path
              className={styles.lane}
              d='M6 39H214'
            />
            <path
              className={styles.arrow}
              d='M196 35.5l4 3.5-4 3.5'
            />

            {Array.from({ length: 20 }, (_, i) => {
              const n = i + 1;
              const top = n <= 10;
              const x = 10 + (top ? i : i - 10) * 20;
              const y = top ? 4 : 44;
              const taken = occupied[i];
              const ev = charging[level].includes(n);
              const key = `${level}-${n}`;
              const isReserved = reserved[key];
              const chosen = selected === n || isReserved;
              const carY = y + (top ? 4 : 2);

              return (
                <g
                  key={`${level}-${n}`}
                  className={taken ? styles.taken : styles.space}
                  onClick={() => !taken && !isReserved && !hold && setSelected(n)}
                  role='button'
                  aria-label={`Space ${n}${taken ? ", occupied" : ", available"}`}
                >
                  <rect
                    className={`${styles.stallBase} ${chosen ? styles.selectedStall : ""}`}
                    x={x + 1.2}
                    y={y + 1}
                    width='17.6'
                    height='28'
                    rx='2.2'
                  />
                  <path
                    className={styles.stallLine}
                    d={`M${x} ${top ? y : y + 30}V${top ? y + 30 : y}M${x + 20} ${top ? y : y + 30}V${top ? y + 30 : y}M${x} ${top ? y : y + 30}H${x + 20}`}
                  />

                  <text
                    className={`${styles.number} ${taken ? styles.hiddenNumber : ""}`}
                    x={x + 10}
                    y={top ? y + 25 : y + 5}
                  >
                    {n}
                  </text>

                  {ev && (
                    <path
                      className={styles.bolt}
                      d={`M${x + 10.8} ${top ? y + 4.4 : y + 21.6}l-2.6 4h2.4l-.8 3.2 2.6-4h-2.4z`}
                    />
                  )}

                  <g
                    ref={(el) => (carRefs.current[`${level}-${i}`] = el)}
                    className={styles.car}
                    style={{ visibility: taken ? "visible" : "hidden" }}
                  >
                    <rect
                      className={styles.carBody}
                      x={x + 3.8}
                      y={carY}
                      width='12.4'
                      height='22'
                      rx='3.4'
                    />
                    <rect
                      className={styles.carGlass}
                      x={x + 5.6}
                      y={top ? y + 17.4 : y + 5.2}
                      width='8.8'
                      height='5.2'
                      rx='1.4'
                    />
                    <rect
                      className={styles.carShine}
                      x={x + 6.4}
                      y={top ? y + 7 : y + 19}
                      width='1.2'
                      height='4'
                      rx='.6'
                    />
                  </g>
                </g>
              );
            })}
          </svg>
        </div>

        <button
          className={styles.go}
          type='button'
          onClick={reserve}
          disabled={!selected || hold > 0}
        >
          <svg viewBox='0 0 16 16'>
            <path d='M8 14.2s4.6-4.3 4.6-7.6A4.6 4.6 0 0 0 3.4 6.6c0 3.3 4.6 7.6 4.6 7.6z' />
            <circle
              cx='8'
              cy='6.6'
              r='1.6'
            />
          </svg>
          {hold ? `Space ${selected || "reserved"} held · ${time}` : selected ? `Reserve space ${selected}` : "Pick a free space"}
        </button>
      </section>
    </main>
  );
}
