/* src/demos/cards-15-park/Demo.jsx */

"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const fields = [
  ["Merchant", "Cox’s, McKeesport"],
  ["Date", "Aug 18"],
  ["Amount", "$2.26"],
  ["Register", "4662 · 04"],
];

export default function Demo() {
  const [status, setStatus] = useState("Draft");
  const [ready, setReady] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const scanRef = useRef(null);
  const photoRef = useRef(null);
  const lightRef = useRef(null);
  const boxRefs = useRef([]);
  const checkRefs = useRef([]);
  const submitRef = useRef(null);
  const faceARef = useRef(null);
  const faceBRef = useRef(null);
  const scanTimeline = useRef(null);
  const valueRefs = useRef([]);
  const categoryRef = useRef(null);

  useEffect(() => {
    gsap.set(lightRef.current, { autoAlpha: 0, y: -30 });
    gsap.set(boxRefs.current, { autoAlpha: 0, scale: 0.96 });
    gsap.set(valueRefs.current, { autoAlpha: 0, yPercent: 110 });
    gsap.set(categoryRef.current, { autoAlpha: 0, scale: 0.7, transformOrigin: "0% 50%" });
    gsap.set(checkRefs.current, { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(faceBRef.current, { autoAlpha: 0, y: 20 });

    return () => scanTimeline.current?.kill();
  }, []);

  const scanReceipt = () => {
    if (scanTimeline.current?.isActive()) return;

    gsap.set(valueRefs.current, { autoAlpha: 0, yPercent: 110 });
    gsap.set(categoryRef.current, { autoAlpha: 0, scale: 0.7 });
    gsap.set(checkRefs.current, { strokeDasharray: 1, strokeDashoffset: 1 });

    setReady(false);
    setSubmitted(false);
    setStatus("Scanning");

    gsap.set(boxRefs.current, { autoAlpha: 0, scale: 0.96 });
    gsap.set(checkRefs.current, {
      strokeDasharray: 1,
      strokeDashoffset: 1,
    });
    gsap.set(lightRef.current, { autoAlpha: 0, y: -30 });
    gsap.set(faceARef.current, { autoAlpha: 1, y: 0 });
    gsap.set(faceBRef.current, { autoAlpha: 0, y: 20 });

    scanTimeline.current = gsap.timeline({
      onComplete: () => {
        setReady(true);
        setStatus("Ready");
      },
    });

    scanTimeline.current
      .fromTo(photoRef.current, { rotation: -1.5, scale: 1.025 }, { rotation: 0, scale: 1, duration: 0.55, ease: "power2.out" })
      .to(lightRef.current, { autoAlpha: 1, duration: 0.15 }, 0.1)
      .to(lightRef.current, { y: scanRef.current.clientHeight - 30, duration: 1.5, ease: "power1.inOut" }, 0.15)
      .to(boxRefs.current, { autoAlpha: 1, scale: 1, duration: 0.25, stagger: 0.15 }, 0.5)
      .to(lightRef.current, { autoAlpha: 0, duration: 0.2 }, 1.7);

    valueRefs.current.forEach((value, i) => {
      const time = 1.85 + i * 0.48;

      scanTimeline.current
        .to(
          value,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.3,
            ease: "power2.out",
          },
          time,
        )
        .to(
          checkRefs.current[i],
          {
            strokeDashoffset: 0,
            duration: 0.35,
            ease: "power2.out",
          },
          time + 0.2,
        );
    });

    scanTimeline.current.to(
      categoryRef.current,
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.35,
        ease: "back.out(1.5)",
      },
      3.85,
    );
  };
  const submitExpense = () => {
    if (!ready || submitted) return;

    setSubmitted(true);
    setStatus("Submitted");

    gsap
      .timeline()
      .to(submitRef.current, {
        scale: 0.97,
        duration: 0.12,
        ease: "power2.in",
      })
      .to(submitRef.current, {
        scale: 1,
        duration: 0.4,
        ease: "back.out(2.5)",
      })
      .to(
        faceARef.current,
        {
          y: -22,
          autoAlpha: 0,
          duration: 0.25,
          ease: "power2.in",
        },
        0.12,
      )
      .fromTo(faceBRef.current, { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.35, ease: "back.out(1.8)" }, 0.28);
  };

  return (
    <main className={styles.stage}>
      <section className={styles.card}>
        <span className={styles.edge} />

        <header className={styles.head}>
          <span className={styles.badge}>
            <svg viewBox='0 0 24 24'>
              <path d='M6.5 3.8h11v16.4l-1.84-1.2-1.83 1.2-1.83-1.2-1.83 1.2-1.83-1.2-1.84 1.2z' />
              <path d='M9.2 8.4h5.6M9.2 11.6h5.6M9.2 14.8h3.2' />
            </svg>
          </span>

          <div>
            <p className={styles.brand}>Spendle · Expenses</p>
            <h1 className={styles.title}>Add expense</h1>
          </div>

          <p className={`${styles.status} ${ready ? styles.statusReady : ""}`}>{status}</p>
        </header>

        <div className={styles.body}>
          <button
            ref={scanRef}
            className={styles.scan}
            type='button'
            onClick={scanReceipt}
            aria-label='Scan receipt'
          >
            <div
              ref={photoRef}
              className={styles.photo}
            >
              <img
                src='/demos/cards-15-park/scontrino.webp'
                alt='Receipt'
                width='600'
                height='1222'
                draggable='false'
              />
              {fields.slice(0, 4).map((_, i) => (
                <span
                  key={i}
                  ref={(el) => (boxRefs.current[i] = el)}
                  className={`${styles.box} ${[styles.merchantBox, styles.dateBox, styles.amountBox, styles.refBox][i]}`}
                />
              ))}
            </div>

            <span
              ref={lightRef}
              className={styles.light}
            />

            <span className={`${styles.corner} ${styles.tl}`} />
            <span className={`${styles.corner} ${styles.tr}`} />
            <span className={`${styles.corner} ${styles.bl}`} />
            <span className={`${styles.corner} ${styles.br}`} />

            <span className={styles.note}>{status === "Scanning" ? "Reading receipt" : "Tap to scan again"}</span>
          </button>

          <dl className={styles.fields}>
            {fields.map(([label, value], i) => (
              <div
                className={styles.field}
                key={label}
              >
                <dt>{label}</dt>
                <dd>
                  <span ref={(el) => (valueRefs.current[i] = el)}>{value}</span>
                  <svg viewBox='0 0 16 16'>
                    <path
                      ref={(el) => (checkRefs.current[i] = el)}
                      pathLength='1'
                      d='M3.6 8.4 6.6 11.2 12.4 4.9'
                    />
                  </svg>
                </dd>
              </div>
            ))}

            <div className={`${styles.field} ${styles.category}`}>
              <dt>Category</dt>
              <dd>
                <span
                  ref={categoryRef}
                  className={styles.chip}
                >
                  Office supplies
                </span>
              </dd>
            </div>
          </dl>
        </div>

        <button
          ref={submitRef}
          className={`${styles.submit} ${submitted ? styles.submitted : ""}`}
          type='button'
          disabled={!ready || submitted}
          onClick={submitExpense}
        >
          <span
            ref={faceARef}
            className={styles.face}
          >
            Submit expense
          </span>
          <span
            ref={faceBRef}
            className={`${styles.face} ${styles.faceB}`}
          >
            <svg viewBox='0 0 16 16'>
              <path d='M3.4 8.5 6.6 11.6 12.6 4.8' />
            </svg>
            Submitted
          </span>
        </button>
      </section>
    </main>
  );
}
