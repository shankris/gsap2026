/* src/demos/widget-07-price-drop/Demo.jsx */

"use client";

import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const PRICE = 249;
const LOW = 219;
const MIN = 149;

export default function Demo() {
  const root = useRef(null);
  const alertRef = useRef(null);
  const pillRef = useRef(null);
  const panelRef = useRef(null);
  const bellRef = useRef(null);
  const trackRef = useRef(null);
  const dragRef = useRef(false);
  const [target, setTarget] = useState(199);
  const [displayPrice, setDisplayPrice] = useState(199);
  const [isOpen, setIsOpen] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const percent = ((target - MIN) / (PRICE - MIN)) * 100;
  const lowPercent = ((LOW - MIN) / (PRICE - MIN)) * 100;
  const saving = PRICE - target;
  const savingPercent = Math.round((saving / PRICE) * 100);

  useLayoutEffect(() => {
    const alert = alertRef.current;
    const pill = pillRef.current;
    const panel = panelRef.current;

    gsap.set(alert, {
      width: pill.offsetWidth,
      height: 46,
      borderRadius: 23,
    });
    gsap.set(panel, { autoAlpha: 0 });

    return () => gsap.killTweensOf([alert, pill, panel]);
  }, []);

  useLayoutEffect(() => {
    const counter = { value: displayPrice };
    const tween = gsap.to(counter, {
      value: target,
      duration: 0.3,
      ease: "power2.out",
      onUpdate: () => setDisplayPrice(Math.round(counter.value)),
    });

    return () => tween.kill();
  }, [target]);

  function openPanel() {
    if (isOpen) return;

    setIsOpen(true);
    const alert = alertRef.current;
    const pill = pillRef.current;
    const panel = panelRef.current;

    gsap.killTweensOf([alert, pill, panel]);
    gsap.set(panel, { autoAlpha: 0 });

    gsap
      .timeline()
      .to(alert, {
        width: alert.parentElement.clientWidth,
        height: 172,
        borderRadius: 18,
        duration: 0.6,
        ease: "back.out(1.25)",
      })
      .to(pill, { autoAlpha: 0, duration: 0.16 }, 0.08)
      .to(panel, { autoAlpha: 1, duration: 0.22 }, 0.25);
  }

  function closePanel() {
    const alert = alertRef.current;
    const pill = pillRef.current;
    const panel = panelRef.current;

    gsap.killTweensOf([alert, pill, panel]);

    gsap
      .timeline({
        onComplete: () => setIsOpen(false),
      })
      .to(panel, { autoAlpha: 0, duration: 0.14 })
      .to(
        alert,
        {
          width: pill.offsetWidth,
          height: 46,
          borderRadius: 23,
          duration: 0.48,
          ease: "back.out(1.2)",
        },
        0.05,
      )
      .to(pill, { autoAlpha: 1, duration: 0.2 }, 0.28);
  }

  function updateTarget(clientX) {
    const rect = trackRef.current.getBoundingClientRect();
    const position = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    let value = Math.round(MIN + position * (PRICE - MIN));

    if (Math.abs(value - LOW) <= 3) value = LOW;
    setTarget(value);
  }

  function handlePointerDown(event) {
    dragRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    updateTarget(event.clientX);
  }

  function handlePointerMove(event) {
    if (dragRef.current) updateTarget(event.clientX);
  }

  function handlePointerUp() {
    dragRef.current = false;
  }

  function handleSliderKey(event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();

    const direction = event.key === "ArrowRight" ? 1 : -1;
    let next = Math.max(MIN, Math.min(PRICE, target + direction));

    if (Math.abs(next - LOW) <= 3) next = LOW;
    setTarget(next);
  }

  function saveAlert() {
    setIsSaved(true);

    gsap
      .timeline()
      .to(bellRef.current, {
        rotation: 18,
        scale: 0.75,
        duration: 0.12,
        ease: "power2.in",
      })
      .to(bellRef.current, {
        rotation: 0,
        scale: 1,
        duration: 0.35,
        ease: "elastic.out(1, 0.4)",
      });

    closePanel();
  }

  return (
    <main className={styles.stage}>
      <section
        className={styles.product}
        ref={root}
        aria-label='Verra Arc headphones'
      >
        <div className={styles.productRow}>
          <div
            className={styles.productPic}
            aria-hidden='true'
          >
            <svg viewBox='0 0 64 64'>
              <path
                className={styles.band}
                d='M14 36V30a18 18 0 0 1 36 0v6'
              />
              <path
                className={styles.bandInner}
                d='M18 34v-4a14 14 0 0 1 28 0v4'
              />
              <rect
                className={styles.cup}
                x='9'
                y='33'
                width='11'
                height='17'
                rx='5.5'
              />
              <rect
                className={styles.cup}
                x='44'
                y='33'
                width='11'
                height='17'
                rx='5.5'
              />
              <path
                className={styles.shine}
                d='M12 37v8M47 37v8'
              />
            </svg>
          </div>

          <div className={styles.productText}>
            <p className={styles.brand}>Verra</p>
            <p className={styles.name}>Arc wireless headphones</p>
            <p className={styles.price}>
              <span>$249</span>
              <span className={styles.note}>Lowest in 30 days: $219</span>
            </p>
          </div>
        </div>

        <div className={styles.slot}>
          <div
            className={styles.alert}
            ref={alertRef}
          >
            <button
              ref={pillRef}
              className={styles.pill}
              type='button'
              aria-expanded={isOpen}
              onClick={openPanel}
            >
              <span
                className={styles.bell}
                ref={bellRef}
              >
                {isSaved ? (
                  <svg
                    viewBox='0 0 24 24'
                    aria-hidden='true'
                  >
                    <path d='m5 12 4.5 4.5L19 7' />
                  </svg>
                ) : (
                  <svg
                    viewBox='0 0 24 24'
                    aria-hidden='true'
                  >
                    <path d='M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.6 1.8H4.9Z' />
                    <path d='M10.2 20.4a2 2 0 0 0 3.6 0' />
                  </svg>
                )}
              </span>
              <span>{isSaved ? `Alert set for $${target}` : "Notify me if it drops"}</span>
            </button>

            <div
              className={styles.panel}
              ref={panelRef}
              aria-hidden={!isOpen}
            >
              <div className={styles.panelHead}>
                <p>Alert me when it’s</p>
                <strong>
                  <span>$</span>
                  {displayPrice}
                </strong>
              </div>

              <div
                className={styles.track}
                ref={trackRef}
                role='slider'
                tabIndex={isOpen ? 0 : -1}
                aria-label='Target price'
                aria-valuemin={MIN}
                aria-valuemax={PRICE}
                aria-valuenow={target}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onKeyDown={handleSliderKey}
              >
                <div className={styles.rail} />
                <div
                  className={styles.fill}
                  style={{ left: `${percent}%` }}
                />
                <div
                  className={styles.low}
                  style={{ left: `${lowPercent}%` }}
                >
                  <span />
                  <small>30-day low</small>
                </div>
                <div
                  className={styles.thumb}
                  style={{ left: `${percent}%` }}
                />
              </div>

              <div className={styles.panelFoot}>
                <p>
                  Save ${saving} ({savingPercent}%)
                </p>
                <div className={styles.buttons}>
                  <button
                    className={styles.cancel}
                    type='button'
                    onClick={closePanel}
                  >
                    Cancel
                  </button>
                  <button
                    className={styles.set}
                    type='button'
                    onClick={saveAlert}
                  >
                    Set alert
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className={styles.foot}>Free returns within 30 days.</p>
      </section>
    </main>
  );
}
