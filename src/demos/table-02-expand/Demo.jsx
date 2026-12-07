/* src/demos/table-02-expand/Demo.jsx */

"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import orders from "./data.json";
import styles from "./Demo.module.css";

const icons = {
  mug: (
    <>
      <path d='M6 8h9v7a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3Z' />
      <path d='M15 10h1.6a2 2 0 0 1 0 4H15' />
    </>
  ),
  plant: (
    <>
      <path d='M8 14h8l-1 5H9Z' />
      <path d='M12 14V8' />
      <path d='M12 10c-2.4 0-4-1.5-4-4 2.4 0 4 1.5 4 4Z' />
      <path d='M12 9c0-2.2 1.4-3.6 3.8-3.6 0 2.2-1.4 3.6-3.8 3.6Z' />
    </>
  ),
  candle: (
    <>
      <path d='M9 10h6v9H9Z' />
      <path d='M12 10V8' />
      <path d='M12 4.6c.9 1 1.2 1.8.6 2.6-.4.5-1.2.5-1.6 0-.6-.8-.3-1.6 1-2.6Z' />
    </>
  ),
  towel: (
    <>
      <path d='M7 5h10v14H7Z' />
      <path d='M7 15h10' />
      <path d='M9.5 17h5' />
    </>
  ),
  vase: <path d='M10 5h4v2c2 1 3 3 3 6s-2 6-5 6-5-3-5-6 1-5 3-6Z' />,
};

function ProductIcon({ type }) {
  return (
    <span className={styles.itemPic}>
      <svg
        viewBox='0 0 24 24'
        aria-hidden='true'
      >
        {icons[type]}
      </svg>
    </span>
  );
}

function OrderDetails({ items, status, onMarkShipped }) {
  return (
    <div className={styles.panel}>
      <div className={styles.items}>
        {items.map(([type, name, qty, price]) => (
          <div
            className={styles.item}
            key={name}
          >
            <ProductIcon type={type} />
            <span className={styles.itemName}>{name}</span>
            <span className={styles.itemQty}>x{qty}</span>
            <span className={styles.itemPrice}>${price.toFixed(2)}</span>
          </div>
        ))}
      </div>

      <div className={styles.shipping}>
        {status !== "Shipped" && (
          <div className={styles.actions}>
            <button
              className={styles.shipLink}
              type='button'
              onClick={onMarkShipped}
              disabled={status === "Shipped"}
            >
              <svg
                viewBox='0 0 24 24'
                aria-hidden='true'
              >
                <path d='M3 7h11v9H3Z' />
                <path d='M14 10h4l3 3v3h-7' />
                <circle
                  cx='7'
                  cy='17.5'
                  r='1.6'
                />
                <circle
                  cx='17'
                  cy='17.5'
                  r='1.6'
                />
              </svg>
              Mark shipped
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Demo() {
  const [expanded, setExpanded] = useState("#2040");
  const [statuses, setStatuses] = useState(() => Object.fromEntries(orders.map((order) => [order.id, order.status])));
  const tagRefs = useRef({});

  function markShipped(order) {
    if (statuses[order.id] === "Shipped") return;

    const tag = tagRefs.current[order.id];
    const roll = tag?.querySelector(`.${styles.tagRoll}`);
    if (!tag || !roll) return;

    const width = tag.offsetWidth;

    roll.innerHTML = "<span>Paid</span><span>Shipped</span>";
    tag.className = `${styles.tag} ${styles.shipped}`;

    gsap
      .timeline()
      .to(tag, {
        width: "auto",
        duration: 0.45,
        ease: "power2.out",
      })
      .to(roll, {
        y: -20,
        duration: 0.45,
        ease: "back.out(2.8)",
      })
      .call(() => {
        roll.innerHTML = "<span>Shipped</span>";
        gsap.set(roll, { y: 0 });
        gsap.set(tag, { clearProps: "width" });

        setStatuses((prev) => ({
          ...prev,
          [order.id]: "Shipped",
        }));
      });
  }

  return (
    <main className={styles.stage}>
      <section className={styles.card}>
        <header className={styles.cardHead}>
          <svg
            className={styles.cardMark}
            viewBox='0 0 24 24'
            aria-hidden='true'
          >
            <path d='M12 20V9' />
            <path d='M12 13c-3.6 0-6-2.2-6-6 3.6 0 6 2.2 6 6Z' />
            <path d='M12 11c0-3.4 2.2-5.6 6-5.6 0 3.4-2.2 5.6-6 5.6Z' />
          </svg>
          <div>
            <p className={styles.brand}>
              Fernlow <span>/ Orders</span>
            </p>
            <p className={styles.subtitle}>4 orders this week</p>
          </div>
        </header>

        <div className={styles.table}>
          <div className={styles.thead}>
            <span>Order</span>
            <span>Customer</span>
            <span className={styles.colDate}>Date</span>
            <span className={styles.colNum}>Total</span>
            <span>Status</span>
            <span />
          </div>

          {orders.map((order) => {
            const isOpen = expanded === order.id;
            const status = statuses[order.id];

            return (
              <div
                className={`${styles.row} ${isOpen ? styles.open : ""}`}
                key={order.id}
              >
                <button
                  className={styles.rowLine}
                  type='button'
                  aria-expanded={isOpen}
                  onClick={() => setExpanded(isOpen ? null : order.id)}
                >
                  <span className={styles.orderId}>{order.id}</span>
                  <span className={styles.customer}>
                    <span>{order.who.split(" ")[0]}</span> <span className={styles.lastName}>{order.who.split(" ").slice(1).join(" ")}</span>
                  </span>
                  <span className={`${styles.date} ${styles.colDate}`}>{order.date}</span>
                  <span className={styles.total}>${order.total.toFixed(2)}</span>
                  <span
                    ref={(el) => (tagRefs.current[order.id] = el)}
                    className={`${styles.tag} ${status === "Shipped" ? styles.shipped : styles.paid}`}
                  >
                    <span className={styles.tagRoll}>
                      <span>{status}</span>
                    </span>
                  </span>
                  <svg
                    className={`${styles.chevron} ${isOpen ? styles.rotated : ""}`}
                    viewBox='0 0 24 24'
                    aria-hidden='true'
                  >
                    <path d='m6 9 6 6 6-6' />
                  </svg>
                </button>

                <div
                  className={`${styles.details} ${isOpen ? styles.detailsExpanded : ""}`}
                  aria-hidden={!isOpen}
                  inert={!isOpen}
                >
                  <div className={styles.detailsInner}>
                    <OrderDetails
                      items={order.items}
                      status={status}
                      onMarkShipped={() => markShipped(order)}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
