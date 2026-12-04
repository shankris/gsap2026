"use client";

// src/demos/dashboard-01/components/NumberRoll.jsx

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import styles from "./NumberRoll.module.css";

const MAX_TURNS = 3;

const isDigit = (char) => char >= "0" && char <= "9";

function NumberFigure({ value }) {
  const chars = [...value];

  return (
    <>
      <span className={styles.srOnly}>{value}</span>

      <span
        className={styles.figure}
        aria-hidden='true'
      >
        {chars.map((char, index) => {
          if (!isDigit(char)) {
            return <span key={`${index}-${char}`}>{char}</span>;
          }

          const turns = Math.min(MAX_TURNS, chars.slice(0, index).filter(isDigit).length + 1);

          const rowCount = turns * 10 + Number(char) + 1;

          return (
            <span
              className={styles.slot}
              key={index}
            >
              <span className={styles.slotSize}>{char}</span>

              <span className={styles.wheel}>
                {Array.from({ length: rowCount }, (_, number) => (
                  <span key={number}>{number % 10}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </>
  );
}

export default function NumberRoll({ value, className = "" }) {
  const numberRef = useRef(null);
  const animationRef = useRef(null);

  const displayValue = typeof value === "number" ? value.toLocaleString("en-US") : String(value ?? "");

  useLayoutEffect(() => {
    const container = numberRef.current;

    if (!container) return;

    const wheels = container.querySelectorAll(`.${styles.wheel}`);

    animationRef.current?.kill();

    if (!wheels.length) return;

    // Start every digit at zero.
    gsap.set(wheels, { y: 0 });

    // Roll each digit to its target value.
    animationRef.current = gsap.to(wheels, {
      y: (_, wheel) => {
        const digitHeight = wheel.parentElement.querySelector(`.${styles.slotSize}`).getBoundingClientRect().height;

        return -(wheel.children.length - 1) * digitHeight;
      },
      duration: 4.4,
      stagger: 0.3,
      ease: "power4.out",
      overwrite: true,
    });

    return () => {
      animationRef.current?.kill();
    };
  }, [displayValue]);

  return (
    <span
      className={`${styles.numberWrap} ${className}`}
      ref={numberRef}
      onCopy={(event) => {
        event.preventDefault();
        event.clipboardData.setData("text/plain", displayValue);
      }}
    >
      <NumberFigure value={displayValue} />
    </span>
  );
}
