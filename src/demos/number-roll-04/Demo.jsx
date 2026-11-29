/* src/demos/number-roll-04/Demo.jsx */
"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { RefreshCw } from "lucide-react";
import styles from "./Demo.module.css";

function formatNumber(number, decimalPlaces, decimalSeparator, thousandSeparator) {
  const fixed = Math.abs(number).toFixed(decimalPlaces);
  const [integerPart, decimalPart] = fixed.split(".");

  const groupedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, thousandSeparator);

  const formatted = decimalPlaces > 0 ? `${groupedInteger}${decimalSeparator}${decimalPart}` : groupedInteger;

  return number < 0 ? `-${formatted}` : formatted;
}

function SlidingDigit({ value, fromNumber, delay }) {
  const digit = Number(value);

  return (
    <span className={styles.digitWindow}>
      <motion.span
        className={styles.digitTrack}
        initial={{ y: fromNumber ? "0em" : `-${digit}em` }}
        animate={{ y: `-${digit}em` }}
        transition={{
          duration: 1.4,
          ease: [0.22, 1, 0.36, 1],
          delay,
        }}
      >
        {Array.from({ length: 10 }, (_, index) => (
          <span
            className={styles.digit}
            key={index}
          >
            {index}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

function SlidingNumber({ number, fromNumber = true, decimalSeparator = ",", decimalPlaces = 0, thousandSeparator = ".", delay = 0 }) {
  const formattedNumber = formatNumber(number, decimalPlaces, decimalSeparator, thousandSeparator);

  const initialNumber = fromNumber ? formattedNumber.replace(/\d/g, "0") : formattedNumber;

  return (
    <div
      className={styles.number}
      aria-label={formattedNumber}
    >
      {Array.from(formattedNumber).map((character, index) => {
        if (/\d/.test(character)) {
          return (
            <SlidingDigit
              key={index}
              value={character}
              fromNumber={fromNumber}
              delay={delay + index * 0.035}
            />
          );
        }

        return (
          <span
            className={styles.separator}
            key={index}
          >
            {character}
          </span>
        );
      })}
    </div>
  );
}

export default function Demo({ number = 2025, fromNumber = true, padStart = true, decimalSeparator = ",", decimalPlaces = 0, thousandSeparator = ".", delay = 0 }) {
  const [run, setRun] = useState(0);

  return (
    <div className={styles.demo}>
      <div className={styles.numberStage}>
        <SlidingNumber
          key={`${run}-${delay}-${fromNumber}-${number}`}
          number={number}
          fromNumber={fromNumber}
          padStart={padStart}
          decimalSeparator={decimalSeparator}
          decimalPlaces={decimalPlaces}
          thousandSeparator={thousandSeparator}
          delay={delay}
        />
      </div>

      <button
        type='button'
        className={styles.replayButton}
        onClick={() => setRun((previous) => previous + 1)}
      >
        <RefreshCw
          size={14}
          strokeWidth={2}
        />
        <span>Replay</span>
      </button>
    </div>
  );
}
