/* src/demos/invoice-01/Demo.jsx */

"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const initialItems = [
  { name: "Poster print, A2", price: 18, qty: 12 },
  { name: "Tote bags", price: 6.5, qty: 40 },
  { name: "Design hours", price: 72, qty: 3 },
  { name: "Courier delivery", price: 24, qty: 1 },
];

const money = (value) =>
  "$" +
  value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function Demo() {
  const [quantities, setQuantities] = useState(initialItems.map((item) => item.qty));
  const [extraOpen, setExtraOpen] = useState(false);
  const [taxOn, setTaxOn] = useState(true);

  const cardRef = useRef(null);
  const rowRefs = useRef([]);
  const qtyRefs = useRef([]);
  const amountRefs = useRef([]);
  const addRef = useRef(null);
  const taxRef = useRef(null);
  const subtotalRef = useRef(null);
  const taxAmountRef = useRef(null);
  const totalRef = useRef(null);
  const animated = useRef({ amounts: [], subtotal: 0, tax: 0, total: 0 });
  const firstCount = useRef(true);

  const subtotal = initialItems.reduce((sum, item, i) => sum + (i === 3 && !extraOpen ? 0 : item.price * quantities[i]), 0);
  const tax = taxOn ? subtotal * 0.2 : 0;
  const total = subtotal + tax;

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!reduceMotion) {
      gsap.fromTo(cardRef.current, { opacity: 0, y: 18, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: "elastic.out(1,0.75)" });
      gsap.fromTo(rowRefs.current.slice(0, 3), { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.5, delay: 0.25, stagger: 0.07, ease: "back.out(1.8)" });
    }

    return () => gsap.killTweensOf([cardRef.current, ...rowRefs.current]);
  }, []);

  useEffect(() => {
    const amounts = initialItems.map((item, i) => (i === 3 && !extraOpen ? 0 : item.price * quantities[i]));

    if (firstCount.current) {
      firstCount.current = false;
      animated.current.amounts = amounts;
      animated.current.subtotal = subtotal;
      animated.current.tax = tax;
      animated.current.total = total;
      amounts.forEach((value, i) => {
        if (amountRefs.current[i]) amountRefs.current[i].textContent = money(value);
      });
      subtotalRef.current.textContent = "Subtotal " + money(subtotal);
      taxAmountRef.current.textContent = "Tax 20% " + money(tax);
      totalRef.current.textContent = money(total);
      return;
    }

    const update = (object, key, value, onUpdate) => {
      gsap.to(object, {
        [key]: value,
        duration: 0.5,
        ease: "power2.out",
        overwrite: true,
        onUpdate,
      });
    };

    amounts.forEach((value, i) => {
      update(animated.current.amounts, i, value, () => {
        if (amountRefs.current[i]) {
          amountRefs.current[i].textContent = money(animated.current.amounts[i]);
        }
      });
    });

    update(animated.current, "subtotal", subtotal, () => {
      subtotalRef.current.textContent = "Subtotal " + money(animated.current.subtotal);
    });
    update(animated.current, "tax", tax, () => {
      taxAmountRef.current.textContent = (taxOn ? "Tax 20% " : "No tax ") + money(animated.current.tax);
    });
    update(animated.current, "total", total, () => {
      totalRef.current.textContent = money(animated.current.total);
    });
  }, [quantities, extraOpen, taxOn, subtotal, tax, total]);

  const changeQty = (index, direction) => {
    setQuantities((current) => {
      const next = [...current];
      next[index] = Math.max(1, Math.min(99, next[index] + direction));
      return next;
    });

    const button = rowRefs.current[index]?.querySelector(direction > 0 ? "[data-plus]" : "[data-minus]");
    if (button) {
      gsap.fromTo(
        button,
        { scale: 0.8 },
        {
          scale: 1,
          duration: 0.4,
          ease: "elastic.out(1.2,0.5)",
          overwrite: true,
        },
      );
    }

    const qty = qtyRefs.current[index];
    if (qty) {
      gsap.fromTo(
        qty,
        { y: direction > 0 ? 9 : -9, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.28,
          ease: "back.out(2)",
          overwrite: true,
        },
      );
    }
  };

  const toggleExtra = () => {
    const opening = !extraOpen;
    setExtraOpen(opening);

    gsap.fromTo(
      addRef.current,
      { scale: 0.96 },
      {
        scale: 1,
        duration: 0.5,
        ease: "elastic.out(1.1,0.5)",
        overwrite: true,
      },
    );

    if (opening) {
      gsap.fromTo(
        rowRefs.current[3],
        { x: -10 },
        {
          x: 0,
          duration: 0.5,
          delay: 0.1,
          ease: "back.out(2)",
        },
      );
    }
  };

  const toggleTax = () => {
    setTaxOn((value) => !value);
    gsap.fromTo(
      taxRef.current,
      { scale: 0.92 },
      {
        scale: 1,
        duration: 0.45,
        ease: "elastic.out(1.1,0.5)",
        overwrite: true,
      },
    );
  };

  return (
    <main className={styles.stage}>
      <section
        className={styles.invoice}
        ref={cardRef}
        aria-label='Invoice line items'
      >
        <header className={styles.head}>
          <div className={styles.what}>
            <strong>Invoice 0142</strong>
            <span>Harbour Print Co.</span>
          </div>
          <span className={styles.pill}>Draft</span>
        </header>

        <ul className={styles.lines}>
          {initialItems.map((item, i) => {
            const isExtra = i === 3;
            return (
              <li
                className={`${styles.line} ${isExtra && !extraOpen ? styles.shut : ""}`}
                key={item.name}
                ref={(el) => (rowRefs.current[i] = el)}
                aria-hidden={isExtra && !extraOpen}
              >
                <div className={styles.lineWrap}>
                  <div className={styles.row}>
                    <div className={styles.name}>
                      <strong>{item.name}</strong>
                      <span>{money(item.price)} each</span>
                    </div>

                    <span className={styles.step}>
                      <button
                        type='button'
                        data-minus
                        aria-label={`One less ${item.name}`}
                        disabled={quantities[i] <= 1}
                        tabIndex={isExtra && !extraOpen ? -1 : 0}
                        onClick={() => changeQty(i, -1)}
                      >
                        <svg viewBox='0 0 12 12'>
                          <path d='M2.5 6h7' />
                        </svg>
                      </button>
                      <span className={styles.qty}>
                        <b ref={(el) => (qtyRefs.current[i] = el)}>{quantities[i]}</b>
                      </span>
                      <button
                        type='button'
                        data-plus
                        aria-label={`One more ${item.name}`}
                        disabled={quantities[i] >= 99}
                        tabIndex={isExtra && !extraOpen ? -1 : 0}
                        onClick={() => changeQty(i, 1)}
                      >
                        <svg viewBox='0 0 12 12'>
                          <path d='M6 2.5v7M2.5 6h7' />
                        </svg>
                      </button>
                    </span>

                    <span
                      className={styles.amount}
                      ref={(el) => (amountRefs.current[i] = el)}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <button
          className={styles.add}
          type='button'
          ref={addRef}
          onClick={toggleExtra}
          aria-expanded={extraOpen}
        >
          <svg viewBox='0 0 16 16'>
            <path d={extraOpen ? "M3 8h10" : "M8 3v10M3 8h10"} />
          </svg>
          {extraOpen ? "Remove last line" : "Add line"}
        </button>

        <div className={styles.sum}>
          <p className={styles.sub}>
            <span ref={subtotalRef}>Subtotal $692.00</span>
            <button
              className={`${styles.tax} ${!taxOn ? styles.taxOff : ""}`}
              type='button'
              ref={taxRef}
              aria-pressed={taxOn}
              onClick={toggleTax}
            >
              <span ref={taxAmountRef}>Tax 20% $138.40</span>
            </button>
          </p>
          <p className={styles.total}>
            <span>Total due</span>
            <strong ref={totalRef}>$830.40</strong>
          </p>
        </div>
      </section>
    </main>
  );
}
