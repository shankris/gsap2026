"use client";

// src/demos/button-08-like/Demo.jsx

import { useRef, useState } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const INITIAL_COUNT = 1284;
const RAYS = 8;

export default function Demo() {
  const [liked, setLiked] = useState(false);
  const buttonRef = useRef(null);
  const heartRef = useRef(null);
  const fillRef = useRef(null);
  const ringRef = useRef(null);
  const raysRef = useRef([]);
  const countRef = useRef(null);
  const countValue = useRef(INITIAL_COUNT);
  const likedRef = useRef(false);
  const burstPlayed = useRef(false);
  const burstRef = useRef(null);
  const burstHideRef = useRef(null);

  const formatCount = (value) => value.toLocaleString("en-GB");

  function handleLike() {
    const nextLiked = !likedRef.current;
    const nextCount = countValue.current + (nextLiked ? 1 : -1);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    likedRef.current = nextLiked;
    setLiked(nextLiked);

    gsap.killTweensOf([heartRef.current, fillRef.current, ringRef.current, ...raysRef.current, countRef.current]);

    burstHideRef.current?.kill();

    if (nextLiked) {
      gsap.set(burstRef.current, { visibility: "visible" });
      gsap.set(ringRef.current, {
        attr: { r: 11 },
        opacity: 1,
        strokeWidth: 2.5,
      });
      gsap.set(raysRef.current, {
        attr: { y2: -24 },
        opacity: 1,
      });

      burstHideRef.current = gsap.delayedCall(0.65, () => {
        gsap.set(burstRef.current, { visibility: "hidden" });
      });
    }
    if (reduced) {
      gsap.set(fillRef.current, { scale: nextLiked ? 1 : 0 });
      countValue.current = nextCount;
      countRef.current.textContent = formatCount(nextCount);
      return;
    }

    if (nextLiked) {
      gsap.timeline().to(heartRef.current, { scale: 0.76, duration: 0.1 }).to(heartRef.current, {
        scale: 1,
        duration: 0.8,
        ease: "elastic.out(1, .4)",
      });

      gsap.to(fillRef.current, {
        opacity: 1,
        duration: 0.18,
        ease: "power1.out",
      });

      gsap.fromTo(
        ringRef.current,
        { attr: { r: 11 }, opacity: 1, strokeWidth: 2.5 },
        {
          attr: { r: 26 },
          opacity: 0,
          strokeWidth: 0,
          duration: 0.33,
          ease: "power2.out",
        },
      );

      raysRef.current.forEach((ray, index) => {
        gsap.fromTo(
          ray,
          { attr: { y2: -24 }, opacity: 1 },
          {
            attr: { y2: -43 },
            opacity: 0,
            duration: 0.6,
            delay: index * 0.012,
            ease: "power2.out",
          },
        );
      });
    } else {
      gsap.to(fillRef.current, {
        opacity: 0,
        duration: 0.25,
        ease: "power2.inOut",
      });

      gsap.fromTo(heartRef.current, { scale: 0.86 }, { scale: 1, duration: 0.55, ease: "elastic.out(1, .4)" });
    }

    gsap.to(countRef.current, {
      y: nextLiked ? -12 : 12,
      opacity: 0,
      duration: 0.16,
      ease: "power2.in",
      onComplete: () => {
        countValue.current = nextCount;
        countRef.current.textContent = formatCount(nextCount);

        gsap.fromTo(countRef.current, { y: nextLiked ? 12 : -12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: "back.out(1.6)" });
      },
    });
  }

  function handlePointerDown() {
    gsap.to(buttonRef.current, {
      scale: 0.96,
      duration: 0.1,
      ease: "power2.out",
    });
  }

  function handlePointerUp() {
    gsap.to(buttonRef.current, {
      scale: 1,
      duration: 0.45,
      ease: "elastic.out(1, .4)",
    });
  }

  function handlePointerEnter() {
    if (!likedRef.current) return;

    gsap.fromTo(
      heartRef.current,
      { scale: 1 },
      {
        keyframes: [
          { scale: 1.16, duration: 0.12 },
          { scale: 0.96, duration: 0.1 },
          { scale: 1.07, duration: 0.12 },
          { scale: 1, duration: 0.16 },
        ],
        ease: "power1.inOut",
      },
    );
  }

  return (
    <main className={styles.stage}>
      <button
        ref={buttonRef}
        className={`${styles.like} ${liked ? styles.isLiked : ""}`}
        type='button'
        aria-label={`${liked ? "Unlike" : "Like"}, ${formatCount(countValue.current)} likes`}
        aria-pressed={liked}
        onClick={handleLike}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onPointerEnter={handlePointerEnter}
      >
        <span
          className={styles.icon}
          aria-hidden='true'
        >
          <svg
            ref={burstRef}
            className={styles.burst}
            viewBox='-60 -60 120 120'
          >
            <circle
              ref={ringRef}
              className={styles.ring}
              r='0'
            />
            {Array.from({ length: RAYS }, (_, index) => (
              <line
                key={index}
                ref={(el) => (raysRef.current[index] = el)}
                x1='0'
                y1='-24'
                x2='0'
                y2='-36'
                transform={`rotate(${index * (360 / RAYS)})`}
              />
            ))}
          </svg>

          <svg
            ref={heartRef}
            className={styles.heart}
            viewBox='0 0 32 32'
          >
            <path
              className={styles.outline}
              d='M16 27.6c-.5 0-1-.2-1.4-.5C8.9 22.6 3.6 18.1 3.6 11.9c0-3.8 2.9-6.6 6.4-6.6 2.5 0 4.6 1.3 6 3.3 1.4-2 3.5-3.3 6-3.3 3.5 0 6.4 2.8 6.4 6.6 0 6.2-5.3 10.7-11 15.2-.4.3-.9.5-1.4.5z'
            />
            <path
              ref={fillRef}
              className={styles.fill}
              d='M16 27.6c-.5 0-1-.2-1.4-.5C8.9 22.6 3.6 18.1 3.6 11.9c0-3.8 2.9-6.6 6.4-6.6 2.5 0 4.6 1.3 6 3.3 1.4-2 3.5-3.3 6-3.3 3.5 0 6.4 2.8 6.4 6.6 0 6.2-5.3 10.7-11 15.2-.4.3-.9.5-1.4.5z'
            />
          </svg>
        </span>

        <span className={styles.count}>
          <span ref={countRef}>{formatCount(INITIAL_COUNT)}</span>
        </span>
      </button>
    </main>
  );
}
