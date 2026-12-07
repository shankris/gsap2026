/* src/demos/mis-05-currency/Demo.jsx */

"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import Flip from "gsap/Flip";
import NumberRoll from "../dashboard-01/components/NumberRoll";
import styles from "./Demo.module.css";

gsap.registerPlugin(Flip);

const currencies = [
  { code: "USD", symbol: "$", per: 1, decimals: 2 },
  { code: "EUR", symbol: "€", per: 0.9213, decimals: 2 },
  { code: "GBP", symbol: "£", per: 0.7712, decimals: 2 },
  { code: "CHF", symbol: "Fr", per: 0.8641, decimals: 2 },
  { code: "JPY", symbol: "¥", per: 151.84, decimals: 0 },
];

const convert = (amount, from, to) => (Number(amount) / from.per) * to.per;

const formatAmount = (value, currency) =>
  Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: currency.decimals,
    maximumFractionDigits: currency.decimals,
  });

const formatInput = (value, currency) =>
  Number(value || 0).toLocaleString("en-US", {
    maximumFractionDigits: currency.decimals,
  });

const cleanInput = (value) => {
  const cleaned = value.replace(/,/g, "").replace(/[^\d.]/g, "");
  const [whole, ...decimal] = cleaned.split(".");
  return decimal.length ? `${whole}.${decimal.join("")}` : whole;
};

function CurrencyPill({ currency, otherCode, open, onToggle, onSelect }) {
  return (
    <div className={styles.pillWrap}>
      <button
        className={styles.pill}
        type='button'
        aria-expanded={open}
        onClick={onToggle}
      >
        <span className={styles.pillSymbol}>{currency.symbol}</span>
        <span className={styles.pillCode}>{currency.code}</span>
        <svg
          viewBox='0 0 16 16'
          aria-hidden='true'
        >
          <path d='M4.5 6.5 8 10l3.5-3.5' />
        </svg>
      </button>

      {open && (
        <div className={styles.menu}>
          {currencies.map((option) => (
            <button
              key={option.code}
              type='button'
              className={`${styles.menuOption} ${option.code === currency.code ? styles.menuSelected : ""}`}
              disabled={option.code === otherCode}
              onClick={() => onSelect(option)}
            >
              <span className={styles.pillSymbol}>{option.symbol}</span>
              <span>{option.code}</span>
              {option.code === currency.code && <span className={styles.check}>✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Demo() {
  const cardRef = useRef(null);
  const rowsRef = useRef(null);
  const swapRef = useRef(null);
  const ringRef = useRef(null);
  const flipState = useRef(null);

  const [rows, setRows] = useState([
    {
      id: "send",
      currency: currencies[0],
      amount: "1000",
    },
    {
      id: "receive",
      currency: currencies[1],
      amount: "921.3",
    },
  ]);

  const [activeMenu, setActiveMenu] = useState(null);
  const [editing, setEditing] = useState(false);
  const [seconds, setSeconds] = useState(30);

  const send = rows[0];
  const receive = rows[1];
  const output = convert(send.amount, send.currency, receive.currency);
  const rate = receive.currency.per / send.currency.per;

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((current) => (current <= 1 ? 30 : current - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!ringRef.current) return;

    gsap.to(ringRef.current, {
      strokeDashoffset: 37.7 * (1 - seconds / 30),
      duration: 0.5,
      ease: "power1.out",
    });
  }, [seconds]);

  useEffect(() => {
    const closeMenu = (event) => {
      if (!cardRef.current?.contains(event.target)) {
        setActiveMenu(null);
      }
    };

    document.addEventListener("pointerdown", closeMenu);
    return () => document.removeEventListener("pointerdown", closeMenu);
  }, []);

  useLayoutEffect(() => {
    if (!flipState.current) return;

    Flip.from(flipState.current, {
      duration: 0.6,
      ease: "power2.inOut",
      absolute: true,
    });

    flipState.current = null;
  }, [rows]);

  const updateAmount = (value) => {
    setRows((current) => {
      const next = [...current];
      next[0] = { ...next[0], amount: cleanInput(value) };
      return next;
    });
  };

  const selectCurrency = (index, currency) => {
    setRows((current) => current.map((row, i) => (i === index ? { ...row, currency } : row)));
    setActiveMenu(null);
  };

  const swapCurrencies = () => {
    if (rowsRef.current) {
      flipState.current = Flip.getState(rowsRef.current.querySelectorAll("[data-currency-row]"));
    }

    const nextAmount = String(output);

    setRows((current) => [
      { ...current[1], amount: nextAmount },
      { ...current[0], amount: current[0].amount },
    ]);

    setActiveMenu(null);

    gsap.to(swapRef.current, {
      rotation: "+=180",
      duration: 0.45,
      ease: "power2.inOut",
    });
  };

  return (
    <main className={styles.stage}>
      <section
        ref={cardRef}
        className={styles.card}
        aria-label='Tidewire currency converter'
      >
        <header className={styles.header}>
          <span className={styles.title}>Send money</span>
          <span className={styles.brand}>Tidewire</span>
        </header>

        <div
          className={styles.rows}
          ref={rowsRef}
        >
          {rows.map((row, index) => {
            const isSend = index === 0;
            const amount = isSend ? (editing ? row.amount : formatInput(row.amount, row.currency)) : formatAmount(output, receive.currency);

            return (
              <div
                key={row.id}
                data-currency-row
                className={styles.row}
              >
                <span className={styles.rowLabel}>{isSend ? "You send" : "They receive"}</span>

                <div className={styles.amount}>
                  {isSend ? (
                    <input
                      className={styles.numberInput}
                      type='text'
                      inputMode='decimal'
                      value={amount}
                      onFocus={() => setEditing(true)}
                      onBlur={() => setEditing(false)}
                      onChange={(event) => updateAmount(event.target.value)}
                      aria-label='Amount to send'
                    />
                  ) : (
                    <span className={styles.number}>
                      <NumberRoll
                        value={amount}
                        className={styles.numberRoll}
                      />
                    </span>
                  )}

                  <CurrencyPill
                    currency={row.currency}
                    otherCode={rows[1 - index].currency.code}
                    open={activeMenu === index}
                    onToggle={() => setActiveMenu(activeMenu === index ? null : index)}
                    onSelect={(currency) => selectCurrency(index, currency)}
                  />
                </div>
              </div>
            );
          })}

          <button
            ref={swapRef}
            className={styles.swap}
            type='button'
            aria-label='Swap currencies'
            onClick={swapCurrencies}
          >
            <svg
              viewBox='0 0 20 20'
              aria-hidden='true'
            >
              <path d='M7 3.5v12M3.8 6.7 7 3.5l3.2 3.2' />
              <path d='M13 16.5v-12M9.8 13.3l3.2 3.2 3.2-3.2' />
            </svg>
          </button>
        </div>

        <div className={styles.meta}>
          <p className={styles.rate}>
            1 {send.currency.code}
            <span>=</span>
            <strong>{rate.toFixed(4)}</strong>
            {receive.currency.code}
          </p>

          <p className={styles.lock}>
            <svg
              viewBox='0 0 16 16'
              aria-hidden='true'
            >
              <circle
                className={styles.track}
                cx='8'
                cy='8'
                r='6'
              />
              <circle
                ref={ringRef}
                className={styles.ring}
                cx='8'
                cy='8'
                r='6'
              />
            </svg>
            Rate locked for <strong>{seconds}s</strong>
          </p>
        </div>

        <button
          className={styles.cta}
          type='button'
        >
          Review transfer
        </button>
      </section>
    </main>
  );
}
