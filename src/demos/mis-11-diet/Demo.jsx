/* src/demos/mis-11-diet/Demo.jsx */

"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const needs = [
  {
    name: "Vegetarian",
    id: "vegetarian",
    paths: ["M3 13c0-6 4-10 10-10 0 6-4 10-10 10Z", "M3 13l5.5-5.5"],
  },
  {
    name: "Vegan",
    id: "vegan",
    paths: ["M8 14V8", "M8 8c0-2.6-2-4.3-5-4.3C3 6.3 5 8 8 8Z", "M8 10c0-2.2 1.8-3.6 5-3.6 0 2.3-2 3.6-5 3.6Z"],
  },
  {
    name: "Gluten-free",
    id: "gluten",
    paths: ["M8 14.2V4.8", "M8 4.8 6.2 2.8M8 4.8l1.8-2", "M8 8.2 5.2 6M8 8.2 10.8 6", "M8 11.6 5.2 9.4M8 11.6l2.8-2.2"],
  },
  {
    name: "No nuts",
    id: "nuts",
    paths: ["M8 2.4c2.9 0 4.6 2.5 4.6 5.6S10.9 13.6 8 13.6 3.4 11.1 3.4 8 5.1 2.4 8 2.4Z", "M8 5.2v5.6"],
  },
  {
    name: "No dairy",
    id: "dairy",
    paths: ["M6.2 2.4h3.6", "M6.4 2.4v2.4L4.6 7.4v6.2h6.8V7.4L9.6 4.8V2.4", "M4.6 9.6h6.8"],
  },
  {
    name: "No shellfish",
    id: "shellfish",
    paths: ["M8 13.4c-3.1 0-5.4-2.2-5.4-5.2C2.6 5 5 2.8 8 2.8s5.4 2.2 5.4 5.4c0 3-2.3 5.2-5.4 5.2Z", "M8 13.4V2.8M8 13.4 4.2 4.6M8 13.4l3.8-8.8"],
  },
];

function Chip({ item, selected, implied, onClick }) {
  return (
    <button
      type='button'
      className={`${styles.chip} ${selected ? styles.selected : ""} ${implied ? styles.implied : ""}`}
      data-need={item.id}
      aria-pressed={selected}
      aria-disabled={implied}
      onClick={onClick}
    >
      <span className={styles.chipIcon}>
        <svg
          className={styles.chipPic}
          viewBox='0 0 16 16'
        >
          {item.paths.map((path) => (
            <path
              d={path}
              key={path}
            />
          ))}
        </svg>
        <svg
          className={styles.chipTick}
          viewBox='0 0 16 16'
        >
          <path
            d='M3.4 8.5l3 3 6.2-6.8'
            pathLength='1'
          />
        </svg>
      </span>
      <span>{item.name}</span>
    </button>
  );
}

export default function Demo() {
  const [chosen, setChosen] = useState([]);
  const stageRef = useRef(null);
  const previousRef = useRef([]);
  const noteRef = useRef(null);
  const countRef = useRef(null);

  const vegan = chosen.includes("vegan");
  const impliedIds = vegan ? ["vegetarian", "dairy"] : [];
  const selectedIds = [...new Set([...chosen, ...impliedIds])];

  const explicitNeeds = needs.filter((item) => chosen.includes(item.id));
  const note = explicitNeeds.length ? `${explicitNeeds.map((item) => item.name).join(", ")}.` : "No special needs.";
  const count = explicitNeeds.length ? `${explicitNeeds.length} selected` : "None";

  function toggleNeed(id) {
    if (vegan && ["vegetarian", "dairy"].includes(id)) {
      const chip = stageRef.current?.querySelector(`[data-need="${id}"]`);
      if (chip) {
        gsap.fromTo(chip, { x: 0 }, { x: -3, duration: 0.055, repeat: 5, yoyo: true, ease: "none" });
      }
      return;
    }

    setChosen((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  useEffect(() => {
    const root = stageRef.current;
    if (!root) return;

    const previous = previousRef.current;
    const changed = needs.filter((item) => previous.includes(item.id) !== selectedIds.includes(item.id));

    changed.forEach((item) => {
      const chip = root.querySelector(`[data-need="${item.id}"]`);
      if (!chip) return;

      const active = selectedIds.includes(item.id);
      const pic = chip.querySelector(`.${styles.chipPic}`);
      const tick = chip.querySelector(`.${styles.chipTick}`);
      const tickPath = tick.querySelector("path");

      gsap.killTweensOf([chip, pic, tick, tickPath]);

      if (active) {
        gsap.fromTo(chip, { scale: 1 }, { scale: 1.045, duration: 0.14, yoyo: true, repeat: 1, ease: "power2.out" });
      }

      gsap.to(pic, {
        opacity: active ? 0 : 0.72,
        scale: active ? 0.65 : 1,
        duration: 0.22,
        ease: "power2.out",
      });

      gsap.to(tick, {
        opacity: active ? 1 : 0,
        duration: 0.16,
      });

      gsap.to(tickPath, {
        strokeDashoffset: active ? 0 : 1,
        duration: 0.28,
        delay: active ? 0.06 : 0,
        ease: "power2.out",
      });
    });

    if (vegan && !previous.includes("vegan")) {
      const owner = root.querySelector('[data-need="vegan"]');
      gsap.fromTo(owner, { y: 0, rotation: 0 }, { y: -2, rotation: -2, duration: 0.13, yoyo: true, repeat: 1, ease: "power1.inOut" });
    }

    previousRef.current = [...selectedIds];

    gsap.fromTo([noteRef.current, countRef.current], { y: 5, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.24, stagger: 0.035, ease: "power2.out" });
  }, [chosen]);

  return (
    <main
      className={styles.stage}
      ref={stageRef}
    >
      <section className={styles.diet}>
        <header className={styles.head}>
          <h1 className={styles.title}>Any dietary needs?</h1>
          <p className={styles.sub}>Saturday at 8 pm, table for four</p>
        </header>

        <div className={styles.chips}>
          {needs.map((item) => (
            <Chip
              key={item.id}
              item={item}
              selected={selectedIds.includes(item.id)}
              implied={impliedIds.includes(item.id) && !chosen.includes(item.id)}
              onClick={() => toggleNeed(item.id)}
            />
          ))}
        </div>

        <footer className={styles.note}>
          <div className={styles.noteRow}>
            <span className={styles.label}>Note for the kitchen</span>
            <span
              className={styles.count}
              ref={countRef}
            >
              {count}
            </span>
          </div>
          <p
            className={styles.noteText}
            ref={noteRef}
          >
            {note}
          </p>
        </footer>
      </section>
    </main>
  );
}
