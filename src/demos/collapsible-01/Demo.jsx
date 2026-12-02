/* src/demos/collapsible-01/Demo.jsx */
"use client";

import { useId, useState } from "react";
import { ShoppingBag, Plus, Minus } from "lucide-react";
import styles from "./Demo.module.css";

const lines = [
  {
    name: "Linen overshirt",
    note: "Sand, size M",
    price: 89,
  },
  {
    name: "Canvas tote, 2 pack",
    note: "Natural",
    price: 38,
  },
  {
    name: "Wool socks, 3 pack",
    note: "Charcoal, size L",
    price: 21,
  },
];

const shipping = 6;

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export default function Collapsible01() {
  const [isOpen, setIsOpen] = useState(false);
  const contentId = useId();

  const subtotal = lines.reduce((sum, line) => sum + line.price, 0);
  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  const total = subtotal + shipping + tax;

  return (
    <section className={`${styles.card} ${isOpen ? styles.open : ""}`}>
      <button
        type='button'
        className={styles.trigger}
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={() => setIsOpen((current) => !current)}
      >
        <span className={styles.headerContent}>
          <span className={styles.iconWrap}>
            <ShoppingBag
              size={20}
              strokeWidth={1.8}
            />
          </span>

          <span className={styles.headerText}>
            <span className={styles.heading}>Order summary</span>
            <span className={styles.note}>{lines.length} items</span>
          </span>
        </span>

        <span className={styles.headerActions}>
          <span className={styles.headerTotal}>{money.format(total)}</span>

          <span
            className={styles.indicator}
            aria-hidden='true'
          >
            {isOpen ? (
              <Minus
                size={18}
                strokeWidth={1.8}
              />
            ) : (
              <Plus
                size={18}
                strokeWidth={1.8}
              />
            )}
          </span>
        </span>
      </button>

      <div
        id={contentId}
        className={styles.contentGrid}
        aria-hidden={!isOpen}
        inert={!isOpen}
      >
        <div className={styles.contentInner}>
          <div className={styles.content}>
            <div className={styles.items}>
              {lines.map((line) => (
                <div
                  className={styles.item}
                  key={line.name}
                >
                  <span className={styles.itemDetails}>
                    <span className={styles.itemName}>{line.name}</span>
                    <span className={styles.itemNote}>{line.note}</span>
                  </span>

                  <span className={styles.itemPrice}>{money.format(line.price)}</span>
                </div>
              ))}
            </div>

            <div className={styles.breakdown}>
              <p>
                <span>Shipping</span>
                <span>{money.format(shipping)}</span>
              </p>

              <p>
                <span>Estimated tax</span>
                <span>{money.format(tax)}</span>
              </p>
            </div>

            <div className={styles.finalTotal}>
              <span>Total</span>
              <span>{money.format(total)}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
