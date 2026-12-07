/* src/demos/widget-06-commute/Demo.jsx */

"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const MODES = [
  { name: "Train", peak: 26, quiet: 24, icon: "train" },
  { name: "Bike", peak: 34, quiet: 34, icon: "bike" },
  { name: "Car", peak: 47, quiet: 22, icon: "car" },
];

function Icon({ type }) {
  if (type === "train") {
    return (
      <svg viewBox='0 0 16 16'>
        <path d='M4.2 2.8h7.6a1.6 1.6 0 0 1 1.6 1.6v5.8a1.6 1.6 0 0 1-1.6 1.6H4.2a1.6 1.6 0 0 1-1.6-1.6V4.4a1.6 1.6 0 0 1 1.6-1.6Z' />
        <path d='M2.6 7.4h10.8M5.6 11.8 4.4 14m6-2.2 1.2 2.2M5.4 9.7h.2m4.8 0h.2' />
      </svg>
    );
  }

  if (type === "bike") {
    return (
      <svg viewBox='0 0 16 16'>
        <circle
          cx='3.8'
          cy='10.8'
          r='2.6'
        />
        <circle
          cx='12.2'
          cy='10.8'
          r='2.6'
        />
        <path d='m3.8 10.8 2.8-5h3.2l2.4 5m-5.6-5 2.8 5H3.8M5.8 4.2h1.8m2.2 1.6-.6-1.6h1.6' />
      </svg>
    );
  }

  return (
    <svg viewBox='0 0 16 16'>
      <path d='M2 10.6V8.4l1.9-3.2h6.4l2.4 3 1.3.5v1.9Z' />
      <path d='M4.3 8.2h7.2' />
      <circle
        cx='5'
        cy='10.9'
        r='1.3'
      />
      <circle
        cx='11'
        cy='10.9'
        r='1.3'
      />
    </svg>
  );
}

export default function Demo() {
  const root = useRef(null);

  useLayoutEffect(() => {
    const scope = root.current;
    const $ = (selector) => scope.querySelector(selector);
    const $$ = (selector) => [...scope.querySelectorAll(selector)];

    const card = $(`.${styles.card}`);
    const mark = $("[data-mark]");
    const pill = $("[data-pill]");
    const output = $("[data-outbest]");
    const options = $$("[data-when]");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const motion = !reduced;
    const FULL = 60;
    const MORPH = 0.8;
    const STAGGER = 0.08;

    const ways = $$("[data-way]").map((el) => ({
      el,
      name: el.dataset.name,
      bar: el.querySelector("[data-outbar]"),
      number: el.querySelector("[data-outmin]"),
      value: { minutes: 0 },
    }));

    let when = "peak";
    let best = -1;

    const minutes = (way, period = when) => Number(way.el.dataset[period]);
    const rowTop = (index) => ways[index].el.offsetTop;

    function draw(way) {
      way.bar.style.width = `${Math.min(way.value.minutes / FULL, 1) * 100}%`;
      way.number.textContent = Math.round(way.value.minutes);
    }

    function crown(index, quick = false) {
      const changed = index !== best;
      best = index;

      ways.forEach((way, i) => {
        way.el.classList.toggle(styles.best, i === index);
      });

      const text = `${ways[index].name}, ${minutes(ways[index])} min door to door`;

      if (quick || !motion) {
        gsap.set(mark, { y: rowTop(index), scaleY: 1 });
        gsap.set(output, { yPercent: 0, opacity: 1 });
        output.textContent = text;
        return;
      }

      if (changed) {
        gsap.to(mark, {
          y: rowTop(index),
          duration: 0.55,
          ease: "back.out(1.7)",
          overwrite: true,
        });
        gsap.fromTo(
          mark,
          { scaleY: 0.8 },
          {
            scaleY: 1,
            duration: 0.6,
            ease: "elastic.out(1, 0.5)",
            delay: 0.12,
          },
        );
      } else {
        gsap.to(mark, { y: rowTop(index), duration: 0.3 });
      }

      if (output.textContent === text) return;

      gsap.to(output, {
        yPercent: -60,
        opacity: 0,
        duration: 0.1,
        ease: "power2.in",
        overwrite: true,
        onComplete: () => {
          output.textContent = text;
          gsap.fromTo(
            output,
            { yPercent: 60, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.28,
              ease: "back.out(2)",
            },
          );
        },
      });
    }

    function selectPeriod(period, quick = false) {
      when = period;
      const selected = options.findIndex((option) => option.dataset.when === period);

      options.forEach((option, index) => {
        const active = index === selected;
        option.classList.toggle(styles.active, active);
        option.setAttribute("aria-checked", String(active));
        option.tabIndex = active ? 0 : -1;
      });

      if (quick || !motion) {
        gsap.set(pill, { xPercent: selected * 100 });
      } else {
        gsap.to(pill, {
          xPercent: selected * 100,
          duration: 0.45,
          ease: "back.out(1.5)",
          overwrite: true,
        });
      }

      let winner = 0;

      ways.forEach((way, index) => {
        const target = minutes(way);
        if (target < minutes(ways[winner])) winner = index;

        way.el.setAttribute("aria-label", `${way.name}, ${target} minutes`);
        gsap.killTweensOf(way.value);

        if (quick || !motion) {
          way.value.minutes = target;
          draw(way);
        } else {
          gsap.to(way.value, {
            minutes: target,
            duration: MORPH,
            ease: "power3.inOut",
            delay: index * STAGGER,
            overwrite: true,
            onUpdate: () => draw(way),
          });
        }
      });

      if (quick || !motion) crown(winner, true);
      else gsap.delayedCall(MORPH * 0.45, () => crown(winner));
    }

    const handlers = [];

    options.forEach((option, index) => {
      const click = () => {
        if (option.dataset.when !== when) selectPeriod(option.dataset.when);
      };

      const keydown = (event) => {
        const direction = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
        if (!direction) return;

        const next = options[Math.max(0, Math.min(options.length - 1, index + direction))];
        selectPeriod(next.dataset.when);
        next.focus();
        event.preventDefault();
      };

      option.addEventListener("click", click);
      option.addEventListener("keydown", keydown);
      handlers.push(() => {
        option.removeEventListener("click", click);
        option.removeEventListener("keydown", keydown);
      });
    });

    const resize = () => {
      if (best >= 0) gsap.set(mark, { y: rowTop(best) });
    };
    window.addEventListener("resize", resize);

    ways.forEach(draw);
    crown(0, true);
    selectPeriod("peak");

    if (motion) {
      gsap.from(card, {
        opacity: 0,
        y: 14,
        duration: 0.6,
        ease: "power3.out",
        clearProps: "opacity,transform",
      });
    }

    return () => {
      handlers.forEach((remove) => remove());
      window.removeEventListener("resize", resize);
      gsap.killTweensOf([card, mark, pill, output, ...ways.map((way) => way.value)]);
    };
  }, []);

  return (
    <main
      className={styles.stage}
      ref={root}
    >
      <section
        className={styles.card}
        aria-labelledby='commute-title'
      >
        <header className={styles.head}>
          <div className={styles.what}>
            <h1
              className={styles.title}
              id='commute-title'
            >
              Commute
            </h1>
            <p className={styles.subtitle}>To Canary Wharf</p>
          </div>

          <div
            className={styles.when}
            role='radiogroup'
            aria-label='When you leave'
          >
            <span
              className={styles.pill}
              data-pill
              aria-hidden='true'
            />
            <button
              className={`${styles.option} ${styles.active}`}
              data-when='peak'
              role='radio'
              aria-checked='true'
              type='button'
            >
              8 am
            </button>
            <button
              className={styles.option}
              data-when='quiet'
              role='radio'
              aria-checked='false'
              tabIndex={-1}
              type='button'
            >
              Off-peak
            </button>
          </div>
        </header>

        <ul className={styles.ways}>
          <li
            className={styles.highlight}
            data-mark
            aria-hidden='true'
          />
          {MODES.map((mode) => (
            <li
              className={styles.way}
              data-way
              data-name={mode.name}
              data-peak={mode.peak}
              data-quiet={mode.quiet}
              key={mode.name}
              aria-label={`${mode.name}, ${mode.peak} minutes`}
            >
              <span className={styles.icon}>
                <Icon type={mode.icon} />
              </span>
              <span className={styles.name}>{mode.name}</span>
              <span className={styles.track}>
                <i data-outbar />
              </span>
              <span className={styles.minutes}>
                <b data-outmin>0</b> min
              </span>
            </li>
          ))}
        </ul>

        <footer
          className={styles.footer}
          aria-live='polite'
        >
          <span className={styles.label}>Fastest</span>
          <span className={styles.fastestClip}>
            <b
              className={styles.fastest}
              data-outbest
            >
              Train, 26 min door to door
            </b>
          </span>
        </footer>
      </section>
    </main>
  );
}
