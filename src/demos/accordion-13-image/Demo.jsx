"use client";

// src/demos/accordion-13-image/Demo.jsx

import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const rooms = [
  {
    name: "The Lantern Room",
    kind: "Double room",
    size: 26,
    view: "Courtyard view",
    price: 180,
    image: "/demos/accordion-13-image/studio.webp",
  },
  {
    name: "Olive Suite",
    kind: "Suite",
    size: 38,
    view: "Garden view",
    price: 260,
    image: "/demos/accordion-13-image/giardino.webp",
  },
  {
    name: "Library Room",
    kind: "Double room",
    size: 30,
    view: "Old town view",
    price: 210,
    image: "/demos/accordion-13-image/biblioteca.webp",
  },
  {
    name: "The Salon",
    kind: "Junior suite",
    size: 44,
    view: "Balcony, garden",
    price: 320,
    image: "/demos/accordion-13-image/salotto.webp",
  },
];

export default function Demo() {
  const [active, setActive] = useState(0);
  const cardsRef = useRef([]);

  useLayoutEffect(() => {
    const cards = cardsRef.current.filter(Boolean);
    const activeCard = cards[active];
    const mobile = window.matchMedia("(max-width: 520px)").matches;

    gsap.to(cards, {
      flexGrow: (i) => (i === active ? (mobile ? 4 : 3.2) : 1),
      y: (i) => (i === active ? -4 : 0),
      boxShadow: (i) => (i === active ? "0 12px 24px -8px rgba(40,28,16,.35), 0 28px 48px -24px rgba(40,28,16,.5)" : "0 6px 14px -6px rgba(40,28,16,.22), 0 22px 40px -22px rgba(40,28,16,.35)"),
      duration: 0.9,
      ease: "back.out(1.15)",
    });

    gsap.to(
      cards.map((card) => card.querySelector("img")),
      {
        x: 0,
        scale: 1.08,
        duration: 0.8,
        ease: "power3.out",
      },
    );

    const image = activeCard.querySelector("img");
    const content = activeCard.querySelectorAll(".room-content > *");

    gsap.fromTo(image, { x: 26, scale: 1.12 }, { x: 0, scale: 1.08, duration: 1.08, ease: "back.out(1.4)", overwrite: true });

    gsap.fromTo(content, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: "back.out(1.6)" });
  }, [active]);

  return (
    <main className={styles.stage}>
      <div className={styles.wrap}>
        <header className={styles.head}>
          <div className={styles.brand}>
            <svg
              viewBox='0 0 24 24'
              aria-hidden='true'
            >
              <path d='M4.5 19.5h15M6.5 19.5v-6a5.5 5.5 0 0 1 11 0v6M12 5.2V3.5M5.4 8.4 4.2 7.2M18.6 8.4l1.2-1.2' />
            </svg>
            Casa Lumea
          </div>
          <p>Four rooms, one garden</p>
        </header>

        <div
          className={styles.row}
          onMouseLeave={() => setActive(0)}
        >
          {rooms.map((room, i) => (
            <article
              ref={(el) => (cardsRef.current[i] = el)}
              className={`${styles.card} ${i === active ? styles.active : ""}`}
              key={room.name}
              role='button'
              tabIndex={0}
              aria-expanded={i === active}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActive(i);
                }
              }}
            >
              <img
                className={styles.photo}
                src={room.image}
                alt={room.name}
              />
              <div className={styles.shade} />

              <span className={styles.spine}>{room.name}</span>

              <div className={`${styles.info} room-content`}>
                <p className={styles.kind}>{room.kind}</p>
                <h2>{room.name}</h2>
                <p className={styles.meta}>
                  {room.size} m² <span>·</span> {room.view}
                </p>
                <p className={styles.price}>
                  <strong>€{room.price}</strong> / night
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
