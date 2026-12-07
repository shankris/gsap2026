/* src/demos/status-01-update/Demo.jsx */

"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const statuses = ["paid", "shipped", "delivered", "cancelled"];

const sizes = [
  { id: "small", label: "Small" },
  { id: "medium", label: "Medium" },
  { id: "large", label: "Large" },
];

export default function Demo() {
  const [status, setStatus] = useState("ordered");
  const statusRef = useRef("ordered");
  const pillRefs = useRef({});
  const animating = useRef(false);

  function updateStatus(nextStatus) {
    if (animating.current || statusRef.current === nextStatus) return;

    animating.current = true;

    const animations = sizes.map(({ id }) => {
      const pill = pillRefs.current[id];
      const roll = pill?.querySelector(`.${styles.roll}`);

      if (!pill || !roll) return null;

      const height = pill.offsetHeight;
      const width = pill.offsetWidth;

      const label = (value) => value.charAt(0).toUpperCase() + value.slice(1);

      roll.innerHTML = `<span>${label(statusRef.current)}</span><span>${label(nextStatus)}</span>`;

      pill.className = `${styles.pill} ${styles[id]} ${styles[nextStatus]}`;
      pill.style.width = `${width}px`;

      return gsap
        .timeline()
        .to(pill, {
          width: "auto",
          duration: 0.3,
          ease: "power2.out",
        })
        .to(roll, {
          y: -height,
          duration: 0.5,
          ease: "back.out(0.8)",
        })
        .call(() => {
          roll.innerHTML = `<span>${label(nextStatus)}</span>`;
          gsap.set(roll, { y: 0 });
          gsap.set(pill, { clearProps: "width" });
        });
    });

    gsap.delayedCall(0.82, () => {
      statusRef.current = nextStatus;
      setStatus(nextStatus);
      animating.current = false;
    });
  }

  return (
    <main className={styles.stage}>
      <section className={styles.card}>
        <p className={styles.heading}>Status sizes</p>

        <div className={styles.pills}>
          {sizes.map(({ id, label }) => (
            <div
              className={styles.pillGroup}
              key={id}
            >
              <span
                ref={(el) => (pillRefs.current[id] = el)}
                className={`${styles.pill} ${styles[id]} ${styles[status]}`}
              >
                <span className={styles.roll}>
                  <span>{status}</span>
                </span>
              </span>
              <span className={styles.sizeLabel}>{label}</span>
            </div>
          ))}
        </div>

        <div className={styles.divider} />

        <p className={styles.heading}>Change status</p>

        <div className={styles.buttons}>
          {statuses.map((item) => (
            <button
              className={`${styles.button} ${status === item ? styles.active : ""}`}
              type='button'
              key={item}
              disabled={status === item}
              onClick={() => updateStatus(item)}
            >
              {item.charAt(0).toUpperCase() + item.slice(1)}
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
