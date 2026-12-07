"use client";

// src/demos/chart-10/Demo.jsx

import { useEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const SLIDE_TIME = 0.42;
const ROLL_TIME = 0.9;
const BAR_STAGGER = 0.03;

const PERIODS = [
  {
    label: "Visitors today",
    value: 1284,
    delta: "12.4%",
    note: "vs. yesterday",
    from: "00:00",
    to: "Now",
    bars: [18, 12, 9, 7, 10, 22, 41, 58, 64, 52, 70, 84, 77, 62],
  },
  {
    label: "Visitors this week",
    value: 8912,
    delta: "6.8%",
    note: "vs. last week",
    from: "Mon",
    to: "Sun",
    bars: [52, 61, 58, 73, 80, 46, 39, 55, 64, 70, 76, 88, 49, 66],
  },
  {
    label: "Visitors this month",
    value: 36450,
    delta: "18.2%",
    note: "vs. September",
    from: "Oct 1",
    to: "Oct 25",
    bars: [30, 38, 35, 44, 51, 47, 56, 61, 58, 66, 72, 69, 81, 90],
  },
  {
    label: "Visitors this year",
    value: 412880,
    delta: "41.0%",
    note: "vs. 2025",
    from: "Jan",
    to: "Oct",
    bars: [22, 26, 31, 29, 38, 44, 49, 47, 58, 63, 71, 78, 86, 95],
  },
];

const formatNumber = (value) => value.toLocaleString("en-US");

export default function Demo() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const $ = (selector) => root.querySelector(selector);

    const segment = $(`.${styles.segment}`);
    const pill = $(`.${styles.pill}`);
    const hover = $(`.${styles.hover}`);
    const options = [...root.querySelectorAll("[data-opt]")];

    const number = $(`.${styles.number}`);
    const label = $("[data-label]");
    const delta = $("[data-delta]");
    const badge = $(`.${styles.badge}`);
    const note = $("[data-note]");

    const barsBox = $(`.${styles.bars}`);
    const from = $("[data-from]");
    const to = $("[data-to]");

    if (!segment || !pill || !hover || !options.length || !number || !label || !delta || !badge || !note || !barsBox || !from || !to) return;

    const ctx = gsap.context(() => {
      // Build chart bars once.
      const barElements = [];
      barsBox.innerHTML = "";
      PERIODS[0].bars.forEach((_, index) => {
        const bar = document.createElement("div");
        bar.className = styles.bar;

        if (index === PERIODS[0].bars.length - 1) {
          bar.classList.add(styles.now);
        }

        const fill = document.createElement("span");
        fill.className = styles.barFill;
        bar.appendChild(fill);
        barsBox.appendChild(bar);
        barElements.push(fill);
      });

      // Rolling number.
      let slots = [];

      function buildNumber(value, animate, previousValue = "") {
        const previousDigits = previousValue.replace(/\D/g, "").split("").reverse();

        number.textContent = "";
        slots = [];

        let digitIndex = value.replace(/\D/g, "").length;

        for (const character of value) {
          if (/\d/.test(character)) {
            digitIndex--;

            const slot = document.createElement("span");
            slot.className = styles.slot;

            const column = document.createElement("span");
            column.className = styles.slotColumn;

            for (let k = 0; k < 20; k++) {
              const digit = document.createElement("span");
              digit.textContent = k % 10;
              column.appendChild(digit);
            }

            slot.appendChild(column);
            number.appendChild(slot);

            slots.push({
              slot,
              column,
              target: Number(character),
              old: previousDigits[digitIndex] !== undefined ? Number(previousDigits[digitIndex]) : null,
            });
          } else {
            const separator = document.createElement("span");
            separator.className = styles.sep;
            separator.textContent = character;
            number.appendChild(separator);
          }
        }

        const digitHeight = () => slots[0]?.slot.getBoundingClientRect().height || 0;

        slots.forEach((item, index) => {
          if (!animate || reducedMotion) {
            gsap.set(item.column, {
              y: -item.target * digitHeight(),
            });
            return;
          }

          const start = item.old === null ? 0 : item.old;
          let end = item.target + (item.target <= start ? 10 : 0);

          if (item.old === item.target) {
            end = item.target + 10;
          }

          const fromRight = slots.length - 1 - index;

          gsap.fromTo(
            item.column,
            { y: () => -start * digitHeight() },
            {
              y: () => -end * digitHeight(),
              duration: ROLL_TIME + fromRight * 0.06,
              ease: "power3.out",
              onComplete: () => {
                gsap.set(item.column, {
                  y: -item.target * digitHeight(),
                });
              },
            },
          );

          if (item.old === null) {
            gsap.from(item.slot, {
              opacity: 0,
              duration: 0.35,
              ease: "power2.out",
            });
          }
        });
      }

      // Sliding pill and hover highlight.
      const edge = { left: 0, right: 0 };
      const hoverEdge = { left: 0, right: 0 };

      const getGeometry = (index) => ({
        left: options[index].offsetLeft,
        right: options[index].offsetLeft + options[index].offsetWidth,
      });

      const drawPill = () =>
        gsap.set(pill, {
          x: edge.left,
          width: Math.max(8, edge.right - edge.left),
        });

      const drawHover = () =>
        gsap.set(hover, {
          x: hoverEdge.left,
          width: Math.max(8, hoverEdge.right - hoverEdge.left),
        });

      let current = 0;
      let pillTimeline;

      function movePill(index) {
        const geometry = getGeometry(index);
        pillTimeline?.kill();

        if (reducedMotion) {
          Object.assign(edge, geometry);
          drawPill();
          return;
        }

        const movingRight = geometry.left > edge.left;
        const leading = movingRight ? "right" : "left";
        const trailing = movingRight ? "left" : "right";
        const overshoot = movingRight ? 1 : -1;

        pillTimeline = gsap.timeline({ onUpdate: drawPill });

        pillTimeline
          .to(
            edge,
            {
              [leading]: geometry[leading] + overshoot,
              duration: SLIDE_TIME * 0.62,
              ease: "power3.out",
            },
            0,
          )
          .to(
            edge,
            {
              [trailing]: geometry[trailing] + overshoot,
              duration: SLIDE_TIME * 0.62,
              ease: "power3.out",
            },
            SLIDE_TIME * 0.22,
          )
          .to(
            edge,
            {
              left: geometry.left,
              right: geometry.right,
              duration: SLIDE_TIME * 0.45,
              ease: "sine.inOut",
            },
            ">-0.02",
          );

        gsap.fromTo(
          pill,
          { scaleY: 1 },
          {
            scaleY: 0.94,
            duration: SLIDE_TIME * 0.3,
            ease: "power2.out",
            yoyo: true,
            repeat: 1,
            overwrite: "auto",
          },
        );
      }

      function setWeights(index, instant = false) {
        options.forEach((option, i) => {
          const weight = i === index ? 640 : 500;

          if (instant || reducedMotion) {
            option.style.setProperty("--weight", weight);
          } else {
            gsap.to(option, {
              "--weight": weight,
              duration: 0.35,
              ease: "power2.out",
            });
          }
        });
      }

      // Chart bar transitions.
      function setBars(index, animate = true) {
        const values = PERIODS[index].bars;

        if (!animate || reducedMotion) {
          barElements.forEach((bar, i) => {
            gsap.set(bar, { scaleY: values[i] / 100 });
          });
          return;
        }

        gsap.killTweensOf(barElements);

        const timeline = gsap.timeline();

        timeline
          .to(
            barElements,
            {
              scaleY: (i) => Math.max(0.04, gsap.getProperty(barElements[i], "scaleY") * 0.25),
              duration: 0.18,
              ease: "power2.in",
              stagger: BAR_STAGGER * 0.5,
            },
            0,
          )
          .to(
            barElements,
            {
              scaleY: (i) => values[i] / 100,
              duration: 0.6,
              ease: "back.out(1.6)",
              stagger: BAR_STAGGER,
            },
            0.16,
          );
      }

      // Supporting text transitions.
      function swapText(element, value) {
        if (element.textContent === value) return;

        if (reducedMotion) {
          element.textContent = value;
          return;
        }

        gsap
          .timeline()
          .to(element, {
            opacity: 0,
            y: -4,
            duration: 0.14,
            ease: "power2.in",
          })
          .add(() => {
            element.textContent = value;
          })
          .fromTo(
            element,
            { y: 5 },
            {
              opacity: 1,
              y: 0,
              duration: 0.3,
              ease: "power3.out",
            },
          );
      }

      // Select a period.
      function select(index, focus = false) {
        if (index === current) return;

        const previousNumber = formatNumber(PERIODS[current].value);
        current = index;

        options.forEach((option, i) => {
          const selected = i === index;
          option.setAttribute("aria-checked", selected ? "true" : "false");
          option.tabIndex = selected ? 0 : -1;
        });

        if (focus) options[index].focus();

        movePill(index);
        setWeights(index);

        const period = PERIODS[index];
        buildNumber(formatNumber(period.value), true, previousNumber);
        setBars(index, true);

        swapText(label, period.label);
        swapText(note, period.note);
        swapText(delta, period.delta);
        swapText(from, period.from);
        swapText(to, period.to);

        if (!reducedMotion) {
          gsap.fromTo(
            badge,
            { scale: 0.92 },
            {
              scale: 1,
              duration: 0.5,
              ease: "back.out(2.2)",
            },
          );
        }
      }

      // Pointer interactions.
      options.forEach((option, index) => {
        option.addEventListener("click", () => {
          select(index);
          gsap.to(hover, {
            opacity: 0,
            duration: 0.15,
            overwrite: "auto",
          });
        });

        option.addEventListener("pointerdown", () => {
          if (index === current || reducedMotion) return;

          gsap.fromTo(
            pill,
            { scale: 1 },
            {
              scale: 0.96,
              duration: 0.12,
              yoyo: true,
              repeat: 1,
              ease: "power2.out",
            },
          );
        });

        option.addEventListener("pointerenter", (event) => {
          if (event.pointerType !== "mouse" || index === current) return;

          const geometry = getGeometry(index);

          if (gsap.getProperty(hover, "opacity") < 0.05) {
            Object.assign(hoverEdge, geometry);
            drawHover();
          }

          gsap.to(hoverEdge, {
            left: geometry.left,
            right: geometry.right,
            duration: 0.3,
            ease: "power3.out",
            onUpdate: drawHover,
            overwrite: "auto",
          });

          gsap.to(hover, {
            opacity: 1,
            duration: 0.2,
            overwrite: "auto",
          });
        });

        option.addEventListener("pointerleave", () => {
          gsap.to(hover, {
            opacity: 0,
            duration: 0.25,
            overwrite: "auto",
          });
        });
      });

      // Keyboard navigation.
      function handleKeyDown(event) {
        let next = null;

        if (event.key === "ArrowRight" || event.key === "ArrowDown") {
          next = (current + 1) % options.length;
        }

        if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
          next = (current + options.length - 1) % options.length;
        }

        if (event.key === "Home") next = 0;
        if (event.key === "End") next = options.length - 1;

        if (next === null) return;

        event.preventDefault();
        select(next, true);
      }

      segment.addEventListener("keydown", handleKeyDown);

      // Initial state.
      const geometry = getGeometry(current);
      Object.assign(edge, geometry);
      drawPill();

      setWeights(current, true);
      buildNumber(formatNumber(PERIODS[current].value), false);
      setBars(current, false);

      let active = true;

      if (document.fonts?.ready) {
        document.fonts.ready.then(() => {
          if (!active) return;

          Object.assign(edge, getGeometry(current));
          drawPill();

          slots.forEach((item) => {
            gsap.set(item.column, {
              y: -item.target * item.slot.getBoundingClientRect().height,
            });
          });
        });
      }

      // Keep the pill and number aligned after resizing.
      function handleResize() {
        pillTimeline?.progress(1);

        Object.assign(edge, getGeometry(current));
        drawPill();

        slots.forEach((item) => {
          gsap.set(item.column, {
            y: -item.target * item.slot.getBoundingClientRect().height,
          });
        });
      }

      window.addEventListener("resize", handleResize);

      // Initial entrance (no autoplay sequence).
      if (!reducedMotion) {
        gsap.from($(`.${styles.card}`), {
          y: 14,
          opacity: 0,
          duration: 0.8,
          ease: "power3.out",
        });

        gsap.from(barElements, {
          scaleY: 0,
          duration: 0.8,
          ease: "back.out(1.5)",
          stagger: BAR_STAGGER,
          delay: 0.25,
        });
      }

      return () => {
        active = false;
        window.removeEventListener("resize", handleResize);
        segment.removeEventListener("keydown", handleKeyDown);
        pillTimeline?.kill();
      };
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <main
      className={styles.stage}
      ref={rootRef}
    >
      <section
        className={styles.card}
        aria-label='Plotwise visitors'
      >
        <header className={styles.head}>
          <span className={styles.brand}>
            <svg
              viewBox='0 0 20 20'
              aria-hidden='true'
            >
              <path d='M3.5 15.5 8 9.5l3.2 3 5.3-7' />
              <path d='M3.5 4.5v11h13' />
            </svg>
            Plotwise
          </span>
          <span className={styles.site}>northpine.studio</span>
        </header>

        <div
          className={styles.segment}
          role='radiogroup'
          aria-label='Period'
        >
          <span
            className={styles.hover}
            aria-hidden='true'
          />
          <span
            className={styles.pill}
            aria-hidden='true'
          />

          {["Day", "Week", "Month", "Year"].map((period, i) => (
            <button
              className={styles.option}
              type='button'
              role='radio'
              aria-checked={i === 0}
              tabIndex={i === 0 ? 0 : -1}
              data-opt={i}
              key={period}
            >
              {period}
            </button>
          ))}
        </div>

        <div className={styles.stat}>
          <p className={styles.label}>
            <span data-label>Visitors today</span>
          </p>

          <div className={styles.statRow}>
            <p
              className={styles.number}
              aria-live='polite'
            />

            <span className={styles.badge}>
              <svg
                viewBox='0 0 12 12'
                aria-hidden='true'
              >
                <path d='M6 9.5v-7M2.8 5.6 6 2.4l3.2 3.2' />
              </svg>
              <span data-delta>12.4%</span>
            </span>
          </div>

          <p
            className={styles.note}
            data-note
          >
            vs. yesterday
          </p>
        </div>

        <div
          className={styles.chart}
          aria-hidden='true'
        >
          <div className={styles.grid}>
            <span />
            <span />
            <span />
          </div>
          <div className={styles.bars} />
        </div>

        <div className={styles.axis}>
          <span data-from>00:00</span>
          <span data-to>Now</span>
        </div>
      </section>
    </main>
  );
}
