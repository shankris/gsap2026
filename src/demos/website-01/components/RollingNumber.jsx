"use client";

// src/demos/website-01/components/RollingNumber.jsx

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import styles from "./RollingNumber.module.css";

function RollingDigit({ digit }) {
  const trackRef = useRef(null);
  const previousDigit = useRef(null);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const nextDigit = Number(digit);

    if (previousDigit.current === null) {
      gsap.set(track, { y: `-${nextDigit}em` });
    } else {
      gsap.to(track, {
        y: `-${nextDigit}em`,
        duration: 1,
        ease: "power3.out",
        overwrite: true,
      });
    }

    previousDigit.current = nextDigit;
  }, [digit]);

  return (
    <span
      className={styles.digit}
      aria-hidden='true'
    >
      <span
        ref={trackRef}
        className={styles.digitTrack}
      >
        {Array.from({ length: 10 }, (_, index) => (
          <span key={index}>{index}</span>
        ))}
      </span>
    </span>
  );
}

export default function RollingNumber({ value, className = "" }) {
  const characters = String(value).split("");

  return (
    <span
      className={`${styles.number} ${className}`}
      aria-label={String(value)}
    >
      {characters.map((character, index) =>
        /\d/.test(character) ? (
          <RollingDigit
            key={`digit-${index}`}
            digit={character}
          />
        ) : (
          <span
            key={`symbol-${index}`}
            className={styles.symbol}
            aria-hidden='true'
          >
            {character}
          </span>
        ),
      )}
    </span>
  );
}
