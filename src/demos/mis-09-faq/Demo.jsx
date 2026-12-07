"use client";

// src/demos/mis-09-faq/Demo.jsx

import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const questions = [
  {
    id: "unlock",
    question: "How do I unlock a bike?",
    answer: "Scan the code on the handlebar with the Corvo app. The lock opens with a click and the ride starts.",
    link: "Unlocking guide",
  },
  {
    id: "battery",
    question: "What if the battery runs low?",
    answer: "The display turns amber at 15%, about 8 km left. End the ride at any dock and the next unlock is on us.",
    link: "Find a dock",
  },
  {
    id: "end",
    question: "Where can I end my ride?",
    answer: "At any Corvo dock or painted bay. The map in the app shows the free spaces near you.",
    link: "Open the map",
  },
  {
    id: "price",
    question: "How is a ride priced?",
    answer: "€1 to unlock, then €0.25 a minute. A day pass is €12 and covers the first three hours.",
    link: "See all passes",
  },
  {
    id: "train",
    question: "Can I take the bike on a train?",
    answer: "Yes, on regional trains outside rush hour. Fold the pedals in and keep it by the doors.",
    link: "Travel rules",
  },
];

function highlight(text, query) {
  if (!query.trim()) return text;

  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escaped})`, "ig"));

  return parts.map((part, index) => (part.toLowerCase() === query.toLowerCase() ? <mark key={index}>{part}</mark> : part));
}

export default function Demo() {
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(null);
  const listRef = useRef(null);
  const countRef = useRef(null);
  const mounted = useRef(false);

  const filtered = questions.filter((item) => `${item.question} ${item.answer}`.toLowerCase().includes(query.trim().toLowerCase()));

  const expandedId = query.trim() && filtered.length === 1 ? filtered[0].id : openId;

  // Animate filtering and the result count.
  useLayoutEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }

    const rows = listRef.current?.querySelectorAll("[data-row]");

    if (rows?.length) {
      gsap.fromTo(
        rows,
        { y: 8, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.35,
          stagger: 0.035,
          ease: "power2.out",
          clearProps: "transform",
        },
      );
    }

    if (countRef.current) {
      gsap.fromTo(countRef.current, { y: 5, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, ease: "power2.out" });
    }
  }, [query]);

  // Animate answer height and plus icon.
  useLayoutEffect(() => {
    const rows = listRef.current?.querySelectorAll("[data-row]");
    if (!rows) return;

    rows.forEach((row) => {
      const answer = row.querySelector(`.${styles.answer}`);
      const plus = row.querySelector(`.${styles.plus}`);
      const isOpen = row.dataset.id === expandedId;

      gsap.to(answer, {
        height: isOpen ? "auto" : 0,
        opacity: isOpen ? 1 : 0,
        duration: 0.4,
        ease: "power3.inOut",
        overwrite: true,
      });

      gsap.to(plus, {
        rotation: isOpen ? 45 : 0,
        duration: 0.3,
        ease: "power2.out",
        overwrite: true,
      });
    });
  }, [expandedId, query]);

  return (
    <main className={styles.stage}>
      <section
        className={styles.faq}
        aria-label='Frequently asked questions'
      >
        <header className={styles.head}>
          <div className={styles.brand}>
            <svg
              className={styles.mark}
              viewBox='0 0 24 24'
              aria-hidden='true'
            >
              <circle
                cx='12'
                cy='12'
                r='9'
              />
              <path d='M13.2 5.6 8.6 12.8h3.2l-1 5.6 4.6-7.2h-3.2z' />
            </svg>
            <div>
              <h2 className={styles.title}>Help center</h2>
              <p className={styles.meta}>
                Corvo e-bikes <span>·</span> Rides
              </p>
            </div>
          </div>
          <span className={styles.chip}>FAQ</span>
        </header>

        <div className={styles.search}>
          <svg
            className={styles.lens}
            viewBox='0 0 24 24'
            aria-hidden='true'
          >
            <circle
              cx='10.5'
              cy='10.5'
              r='6'
            />
            <path d='m15 15 5 5' />
          </svg>
          <input
            className={styles.searchInput}
            type='text'
            placeholder='Search questions'
            aria-label='Search questions'
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <button
              className={styles.clear}
              type='button'
              onClick={() => setQuery("")}
              aria-label='Clear search'
            >
              ×
            </button>
          )}
          <span
            className={styles.count}
            aria-live='polite'
          >
            <strong ref={countRef}>{filtered.length}</strong>
            {filtered.length === 1 ? "result" : "results"}
          </span>
        </div>

        <div
          className={styles.list}
          ref={listRef}
        >
          {filtered.map((item) => {
            const isOpen = expandedId === item.id;

            return (
              <div
                className={styles.row}
                data-row
                data-id={item.id}
                key={item.id}
              >
                <button
                  className={styles.question}
                  type='button'
                  aria-expanded={isOpen}
                  onClick={() => setOpenId((previous) => (previous === item.id ? null : item.id))}
                >
                  <span>{highlight(item.question, query)}</span>
                  <span
                    className={styles.plus}
                    aria-hidden='true'
                  >
                    <svg viewBox='0 0 24 24'>
                      <path d='M7 12h10M12 7v10' />
                    </svg>
                  </span>
                </button>

                <div
                  className={styles.answer}
                  aria-hidden={!isOpen}
                >
                  <p>{highlight(item.answer, query)}</p>
                  <span className={styles.more}>
                    <svg
                      viewBox='0 0 24 24'
                      aria-hidden='true'
                    >
                      <path d='M5 12h13m-5-5 5 5-5 5' />
                    </svg>
                    {item.link}
                  </span>
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && <p className={styles.empty}>No questions found. Try another search.</p>}
        </div>
      </section>
    </main>
  );
}
