/* src/demos/star-01/Demo.jsx */

"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const starPath = "M12 3.1l2.62 5.31 5.86.85-4.24 4.13 1 5.84L12 16.48l-5.24 2.75 1-5.84-4.24-4.13 5.86-.85z";
const words = ["How was it? Tap a star", "Not for me", "Okay", "Good", "Great", "Love it"];
const fanPositions = [
  [-82, -29, -24],
  [-43, -51, -12],
  [0, -59, 0],
  [43, -51, 12],
  [82, -29, 24],
];

export default function Demo() {
  const [phase, setPhase] = useState("idle");
  const [rating, setRating] = useState(0);
  const [preview, setPreview] = useState(0);

  const fanRefs = useRef([]);
  const panelRef = useRef(null);
  const starRefs = useRef([]);
  const tickRef = useRef(null);
  const miniRefs = useRef([]);

  const activeRating = preview || rating;

  const fanIn = () => {
    if (phase !== "idle") return;
    fanRefs.current.forEach((star, i) => {
      const [x, y, rotation] = fanPositions[i];
      gsap.to(star, {
        x,
        y,
        rotation,
        scale: 1,
        autoAlpha: 1,
        duration: 0.42,
        delay: i * 0.025,
        ease: "back.out(1.7)",
      });
    });
  };

  const fanOut = () => {
    fanRefs.current.forEach((star) => {
      gsap.to(star, {
        x: 0,
        y: 0,
        rotation: 0,
        scale: 0.4,
        autoAlpha: 0,
        duration: 0.2,
        ease: "power2.in",
      });
    });
  };

  useEffect(() => {
    if (phase === "rate" && panelRef.current) {
      gsap.fromTo(panelRef.current, { autoAlpha: 0, y: 12, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.42, ease: "back.out(1.5)" });
    }

    if (phase === "done") {
      const tl = gsap.timeline();
      tl.fromTo(tickRef.current, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.45, ease: "power2.out" });
      tl.fromTo(miniRefs.current.filter(Boolean), { scale: 0, y: 8, autoAlpha: 0 }, { scale: 1, y: 0, autoAlpha: 1, duration: 0.32, stagger: 0.055, ease: "back.out(2)" }, "-=0.18");
    }
  }, [phase]);

  const chooseRating = (value) => {
    setRating(value);
    setPreview(0);
    const star = starRefs.current[value - 1];
    if (star)
      gsap.fromTo(
        star,
        { scale: 0.75 },
        {
          scale: 1,
          duration: 0.3,
          ease: "back.out(2)",
        },
      );
  };

  const reset = () => {
    setRating(0);
    setPreview(0);
    setPhase("idle");
  };

  return (
    <main className={styles.stage}>
      <svg
        className={styles.defs}
        aria-hidden='true'
      >
        <defs>
          <path
            id='review-star'
            d={starPath}
          />
        </defs>
      </svg>

      <div className={styles.wrap}>
        <p className={styles.note}>
          Your <b>Moss linen overshirt</b> arrived Tuesday
        </p>

        <div
          className={`${styles.pill} ${phase === "rate" ? styles.ratePill : ""} ${phase === "done" ? styles.donePill : ""}`}
          onMouseEnter={fanIn}
          onMouseLeave={fanOut}
        >
          {phase === "idle" && (
            <>
              <div
                className={styles.fan}
                aria-hidden='true'
              >
                {fanPositions.map((_, i) => (
                  <span
                    className={styles.fanStar}
                    key={i}
                    ref={(el) => (fanRefs.current[i] = el)}
                  >
                    <svg viewBox='0 0 24 24'>
                      <use href='#review-star' />
                    </svg>
                  </span>
                ))}
              </div>

              <button
                className={styles.button}
                type='button'
                onClick={() => {
                  fanOut();
                  setPhase("rate");
                }}
              >
                <svg
                  className={styles.icon}
                  viewBox='0 0 24 24'
                  aria-hidden='true'
                >
                  <use href='#review-star' />
                </svg>
                <span>Write a review</span>
              </button>
            </>
          )}

          {phase === "rate" && (
            <div
              className={styles.ratingPanel}
              ref={panelRef}
            >
              <div className={styles.ratingContent}>
                <p className={styles.ratingLabel}>{words[activeRating]}</p>
                <div className={styles.ratingStars}>
                  {Array.from({ length: 5 }, (_, i) => {
                    const value = i + 1;
                    return (
                      <button
                        className={`${styles.ratingStar} ${value <= activeRating ? styles.selected : ""}`}
                        type='button'
                        aria-label={`${value} star${value > 1 ? "s" : ""}`}
                        aria-pressed={rating === value}
                        key={value}
                        ref={(el) => (starRefs.current[i] = el)}
                        onMouseEnter={() => setPreview(value)}
                        onMouseLeave={() => setPreview(0)}
                        onFocus={() => setPreview(value)}
                        onBlur={() => setPreview(0)}
                        onClick={() => chooseRating(value)}
                      >
                        <svg viewBox='0 0 24 24'>
                          <use href='#review-star' />
                        </svg>
                      </button>
                    );
                  })}
                </div>
              </div>
              <button
                className={styles.postButton}
                type='button'
                disabled={!rating}
                onClick={() => setPhase("done")}
              >
                Post
              </button>
            </div>
          )}

          {phase === "done" && (
            <button
              className={styles.doneButton}
              type='button'
              onClick={reset}
            >
              <svg
                className={styles.check}
                viewBox='0 0 24 24'
                aria-hidden='true'
              >
                <path
                  ref={tickRef}
                  pathLength='1'
                  d='M5 12.5l4.5 4.5L19 7'
                />
              </svg>
              <span className={styles.thanks}>Thanks, Ada</span>
              <span className={styles.miniStars}>
                {Array.from({ length: rating }, (_, i) => (
                  <svg
                    viewBox='0 0 24 24'
                    key={i}
                    ref={(el) => (miniRefs.current[i] = el)}
                  >
                    <use href='#review-star' />
                  </svg>
                ))}
              </span>
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
