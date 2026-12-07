/* src/demos/graph-04/Demo.jsx */

"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import styles from "./Demo.module.css";

const names = ["Bills", "Groceries", "Dining out", "Shopping", "Transport"];

const periods = {
  week: {
    range: "Oct 20 – Oct 26",
    amounts: [86, 164, 118, 210, 62],
    note: "this week",
    trend: "up",
    insight: "8% more",
    comparison: "than last week",
  },
  month: {
    range: "Oct 1 – Oct 26",
    amounts: [1040, 642, 418, 460, 286],
    note: "this month",
    trend: "down",
    insight: "12% less",
    comparison: "than September",
  },
  year: {
    range: "Jan 1 – Oct 26",
    amounts: [12480, 7316, 5204, 6122, 3390],
    note: "this year",
    trend: "down",
    insight: "4% less",
    comparison: "than last year",
  },
};

const money = (value) => "$" + Math.round(value).toLocaleString("en-US");

export default function Demo() {
  const container = useRef(null);

  useGSAP(
    () => {
      const root = container.current;
      const $ = (name) => root.querySelector(`.${styles[name]}`);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const accent = "#4f46e5";
      const hex = (color) => {
        const n = parseInt(color.slice(1), 16);
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      };
      const mix = (a, b, t) =>
        "#" +
        a
          .map((v, i) =>
            Math.round(v + (b[i] - v) * t)
              .toString(16)
              .padStart(2, "0"),
          )
          .join("");

      const base = hex(accent);
      const colors = [mix(base, [17, 17, 40], 0.32), accent, mix(base, [255, 255, 255], 0.3), mix(base, [255, 255, 255], 0.52), mix(base, [255, 255, 255], 0.72)];

      const donut = $("donut");
      const slicesGroup = $("slices");
      const legend = $("legend");
      const centerLabel = $("centerLabel");
      const centerValue = $("centerValue");
      const centerNote = $("centerNote");
      const range = $("range");
      const insight = $("insight");
      const trend = $("trend");
      const pill = $("tabPill");
      const tabs = [...root.querySelectorAll("[data-period]")];

      const state = { period: "month", focus: -1 };
      const gap = 2.4;
      const radius = 74;
      const stroke = 18;
      const drawTime = 0.6;
      const morphTime = 0.8;
      const lift = 5;
      const thicken = 6;
      const ns = "http://www.w3.org/2000/svg";

      const slices = names.map((name, i) => {
        const group = document.createElementNS(ns, "g");
        group.classList.add(styles.slice);

        const path = document.createElementNS(ns, "path");
        path.setAttribute("stroke", colors[i]);
        path.setAttribute("stroke-width", stroke);
        group.appendChild(path);
        slicesGroup.appendChild(group);

        return {
          name,
          group,
          path,
          a0: -90,
          a1: -90,
          draw: 0,
          width: stroke,
          lift: 0,
          opacity: 1,
        };
      });

      const rows = names.map((name, i) => {
        const li = document.createElement("li");
        li.className = styles.row;
        li.tabIndex = 0;

        const top = document.createElement("div");
        top.className = styles.rowTop;

        const label = document.createElement("span");
        label.className = styles.rowName;
        label.textContent = name;

        const amount = document.createElement("span");
        amount.className = styles.amount;

        const bar = document.createElement("div");
        bar.className = styles.bar;

        const fill = document.createElement("div");
        fill.className = styles.fill;
        fill.style.background = colors[i];

        top.append(label, amount);
        bar.appendChild(fill);
        li.append(top, bar);
        legend.appendChild(li);

        return { li, amount, fill };
      });

      const arc = (a0, a1) => {
        if (a1 - a0 < 0.05) return "";

        const rad = (d) => (d * Math.PI) / 180;
        const x0 = 100 + radius * Math.cos(rad(a0));
        const y0 = 100 + radius * Math.sin(rad(a0));
        const x1 = 100 + radius * Math.cos(rad(a1));
        const y1 = 100 + radius * Math.sin(rad(a1));

        return `M${x0.toFixed(3)} ${y0.toFixed(3)}A${radius} ${radius} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(3)} ${y1.toFixed(3)}`;
      };

      const render = () => {
        slices.forEach((slice) => {
          const end = slice.a0 + (slice.a1 - slice.a0) * slice.draw;

          slice.path.setAttribute("d", arc(slice.a0, end));
          slice.path.setAttribute("stroke-width", slice.width);

          const mid = (((slice.a0 + slice.a1) / 2) * Math.PI) / 180;

          slice.group.setAttribute("transform", `translate(${Math.cos(mid) * slice.lift} ${Math.sin(mid) * slice.lift})`);
          slice.group.style.opacity = slice.opacity;
        });
      };

      const anglesOf = (period) => {
        const amounts = periods[period].amounts;
        const total = amounts.reduce((a, b) => a + b, 0);
        const free = 360 - gap * amounts.length;
        let angle = -90 + gap / 2;

        return amounts.map((amount) => {
          const start = angle;
          angle += (amount / total) * free;
          const end = angle;
          angle += gap;
          return [start, end];
        });
      };

      const totalOf = (period) => periods[period].amounts.reduce((a, b) => a + b, 0);

      // Rolling numbers
      const roll = (element, text, options = {}) => {
        const chars = [...text];
        const old = element._chars || [];
        const same = old.length === chars.length && old.every((char, i) => /\d/.test(char) === /\d/.test(chars[i]));

        if (!same && old.length && !options.now && !options.swap) {
          element._swap?.kill();

          element._swap = gsap
            .timeline()
            .to(element, {
              y: -5,
              opacity: 0,
              duration: reduced ? 0.12 : 0.13,
              ease: "power2.in",
            })
            .add(() => roll(element, text, { now: true }))
            .fromTo(
              element,
              { y: reduced ? 0 : 6 },
              {
                y: 0,
                opacity: 1,
                duration: reduced ? 0.2 : 0.36,
                ease: reduced ? "none" : "back.out(2)",
              },
            );
          return;
        }

        if (!same) {
          element.textContent = "";

          element._cols = chars.map((char, i) => {
            const window = document.createElement("span");

            if (/\d/.test(char)) {
              window.className = styles.rollWindow;

              const column = document.createElement("span");
              column.className = styles.rollColumn;

              for (let digit = 0; digit < 10; digit++) {
                const item = document.createElement("span");
                item.textContent = digit;
                column.appendChild(item);
              }

              window.appendChild(column);

              const fromRight = old.length - (chars.length - i);
              const previous = fromRight >= 0 && /\d/.test(old[fromRight]) ? Number(old[fromRight]) : 0;

              gsap.set(column, { yPercent: -previous * 10 });
              element.appendChild(window);
              return column;
            }

            window.className = styles.rollSymbol;
            window.textContent = char;
            element.appendChild(window);
            return null;
          });
        }

        element._chars = chars;

        chars.forEach((char, i) => {
          const column = element._cols[i];
          if (!column) return;

          const y = -Number(char) * 10;

          if (reduced || options.now) {
            gsap.set(column, { yPercent: y });
          } else {
            gsap.to(column, {
              yPercent: y,
              duration: 0.55 + (chars.length - i) * 0.03,
              delay: (chars.length - 1 - i) * 0.035,
              ease: "back.out(1.15)",
              overwrite: true,
            });
          }
        });
      };

      const swapText = (element, text) => {
        if (element.textContent === text) return;

        if (reduced) {
          element.textContent = text;
          return;
        }

        gsap
          .timeline()
          .to(element, {
            y: -4,
            opacity: 0,
            duration: 0.14,
            ease: "power2.in",
          })
          .add(() => {
            element.textContent = text;
          })
          .fromTo(
            element,
            { y: 5 },
            {
              y: 0,
              opacity: 1,
              duration: 0.32,
              ease: "back.out(2)",
            },
          );
      };

      const showCenter = () => {
        const data = periods[state.period];

        if (state.focus < 0) {
          swapText(centerLabel, "Total spent");
          roll(centerValue, money(totalOf(state.period)));
          swapText(centerNote, data.note);
          centerNote.style.color = "";
        } else {
          const amount = data.amounts[state.focus];

          swapText(centerLabel, names[state.focus]);
          roll(centerValue, money(amount));
          swapText(centerNote, `${Math.round((amount / totalOf(state.period)) * 100)}% of total`);
          centerNote.style.color = colors[state.focus];
        }
      };

      const showLegend = (period, now = false) => {
        const amounts = periods[period].amounts;
        const max = Math.max(...amounts);

        rows.forEach((row, i) => {
          roll(row.amount, money(amounts[i]), { now });

          gsap.to(row.fill, {
            scaleX: amounts[i] / max,
            duration: now || reduced ? 0 : morphTime,
            delay: now ? 0 : i * 0.04,
            ease: "power3.inOut",
          });
        });
      };

      const focus = (index) => {
        if (state.focus === index) return;
        state.focus = index;

        slices.forEach((slice, i) => {
          const active = i === index;
          const dim = index >= 0 && !active;

          gsap.to(slice, {
            width: active ? stroke + thicken : stroke,
            lift: active && !reduced ? lift : 0,
            opacity: dim ? 0.26 : 1,
            duration: active ? 0.55 : 0.4,
            ease: active ? "back.out(2.4)" : "power3.out",
            onUpdate: render,
            overwrite: "auto",
          });

          gsap.to(rows[i].li, {
            opacity: dim ? 0.38 : 1,
            x: active && !reduced ? 2 : 0,
            duration: 0.3,
            ease: "power2.out",
            overwrite: true,
          });
        });

        showCenter();
      };

      const placePill = (now = false) => {
        const tab = tabs.find((item) => item.dataset.period === state.period);

        const x = tab.offsetLeft;
        const width = tab.offsetWidth;

        if (now || reduced) {
          gsap.set(pill, { x, width });
          return;
        }

        const from = gsap.getProperty(pill, "x");
        const fromWidth = gsap.getProperty(pill, "width");
        const left = Math.min(from, x);
        const right = Math.max(from + fromWidth, x + width);

        gsap
          .timeline({ overwrite: true })
          .to(pill, {
            x: x > from ? from : left,
            width: right - left,
            duration: 0.18,
            ease: "power2.in",
          })
          .to(pill, {
            x,
            width,
            duration: 0.5,
            ease: "back.out(1.8)",
          });
      };

      const choose = (period) => {
        if (state.period === period) return;

        state.period = period;
        state.focus = -1;

        tabs.forEach((tab) => {
          const active = tab.dataset.period === period;
          tab.classList.toggle(styles.selected, active);
          tab.setAttribute("aria-selected", active);
        });

        placePill();

        const data = periods[period];
        swapText(range, data.range);

        insight.innerHTML = "";
        const strong = document.createElement("strong");
        strong.textContent = data.insight;
        insight.append(strong, ` ${data.comparison}`);

        if (!reduced) {
          gsap.fromTo(
            insight,
            { opacity: 0, y: 4 },
            {
              opacity: 1,
              y: 0,
              duration: 0.4,
              ease: "power2.out",
            },
          );
        }

        gsap.to(trend, {
          rotation: data.trend === "up" ? 180 : 0,
          duration: reduced ? 0 : 0.5,
          ease: "back.out(2)",
          transformOrigin: "50% 50%",
        });

        trend.style.stroke = data.trend === "up" ? "#6f6f77" : "#1f9d55";

        const next = anglesOf(period);

        if (reduced) {
          slices.forEach((slice, i) => {
            slice.a0 = next[i][0];
            slice.a1 = next[i][1];
          });
          render();
        } else {
          slices.forEach((slice, i) => {
            gsap.to(slice, {
              a0: next[i][0],
              a1: next[i][1],
              duration: morphTime,
              delay: i * 0.03,
              ease: "power3.inOut",
              onUpdate: render,
            });
          });

          gsap.fromTo(
            donut,
            { scale: 1 },
            {
              scale: 0.975,
              duration: morphTime * 0.4,
              yoyo: true,
              repeat: 1,
              ease: "sine.inOut",
            },
          );
        }

        showLegend(period);
        showCenter();
      };

      // Initial chart
      const initial = anglesOf(state.period);

      slices.forEach((slice, i) => {
        slice.a0 = initial[i][0];
        slice.a1 = initial[i][1];
      });

      roll(centerValue, money(totalOf("month")).replace(/\d/g, "0"), { now: true });

      centerNote.textContent = periods.month.note;

      rows.forEach((row, i) => {
        roll(row.amount, money(periods.month.amounts[i]).replace(/\d/g, "0"), { now: true });
      });

      placePill(true);
      render();

      const intro = gsap.timeline({ delay: 0.25 });

      if (reduced) {
        slices.forEach((slice) => {
          slice.draw = 1;
        });
        render();
        intro.from([donut, legend], { opacity: 0, duration: 0.5 });
      } else {
        intro.from(root.querySelector(`.${styles.card}`), {
          y: 10,
          opacity: 0,
          duration: 0.6,
          ease: "power3.out",
        });

        slices.forEach((slice, i) => {
          intro.to(
            slice,
            {
              draw: 1,
              duration: drawTime,
              ease: "power2.inOut",
              onUpdate: render,
            },
            0.25 + i * drawTime * 0.42,
          );
        });

        intro.from(
          rows.map((row) => row.li),
          {
            opacity: 0,
            x: 6,
            duration: 0.45,
            stagger: 0.06,
            ease: "power2.out",
          },
          0.3,
        );
      }

      intro.add(() => {
        roll(centerValue, money(totalOf(state.period)));
        showLegend(state.period);
      }, 0.35);

      // User interactions only. No automatic cursor or autopilot.
      const cleanups = [];

      slices.forEach((slice, i) => {
        const enter = () => focus(i);
        const leave = () => focus(-1);

        slice.group.addEventListener("pointerenter", enter);
        slice.group.addEventListener("pointerleave", leave);

        cleanups.push(() => {
          slice.group.removeEventListener("pointerenter", enter);
          slice.group.removeEventListener("pointerleave", leave);
        });
      });

      rows.forEach((row, i) => {
        const enter = () => focus(i);
        const leave = () => focus(-1);

        row.li.addEventListener("pointerenter", enter);
        row.li.addEventListener("pointerleave", leave);
        row.li.addEventListener("focus", enter);
        row.li.addEventListener("blur", leave);

        cleanups.push(() => {
          row.li.removeEventListener("pointerenter", enter);
          row.li.removeEventListener("pointerleave", leave);
          row.li.removeEventListener("focus", enter);
          row.li.removeEventListener("blur", leave);
        });
      });

      tabs.forEach((tab) => {
        const handler = () => choose(tab.dataset.period);
        tab.addEventListener("click", handler);
        cleanups.push(() => tab.removeEventListener("click", handler));
      });

      const resize = () => placePill(true);
      window.addEventListener("resize", resize);
      cleanups.push(() => window.removeEventListener("resize", resize));

      return () => {
        cleanups.forEach((cleanup) => cleanup());
        slicesGroup.replaceChildren();
        legend.replaceChildren();
      };
    },
    { scope: container },
  );

  return (
    <main
      className={styles.stage}
      ref={container}
    >
      <section className={styles.card}>
        <header className={styles.header}>
          <div className={styles.title}>
            <svg
              className={styles.mark}
              viewBox='0 0 24 24'
              aria-hidden='true'
            >
              <path d='M12 3.5c3.8 2.6 5.7 5.7 5.7 9.1a5.7 5.7 0 0 1-11.4 0c0-3.4 1.9-6.5 5.7-9.1Z' />
              <path
                className={styles.vein}
                d='M12 9v10.2'
              />
            </svg>
            <div>
              <p className={styles.name}>Spending</p>
              <p className={styles.range}>Oct 1 – Oct 26</p>
            </div>
          </div>

          <div
            className={styles.tabs}
            role='tablist'
            aria-label='Period'
          >
            <span
              className={styles.tabPill}
              aria-hidden='true'
            />
            {["week", "month", "year"].map((period) => (
              <button
                key={period}
                className={`${styles.tab} ${period === "month" ? styles.selected : ""}`}
                type='button'
                role='tab'
                data-period={period}
                aria-selected={period === "month"}
              >
                {period.charAt(0).toUpperCase() + period.slice(1)}
              </button>
            ))}
          </div>
        </header>

        <div className={styles.body}>
          <div className={styles.donut}>
            <svg
              viewBox='0 0 200 200'
              aria-hidden='true'
            >
              <circle
                className={styles.track}
                cx='100'
                cy='100'
                r='74'
              />
              <g className={styles.slices} />
            </svg>

            <div
              className={styles.center}
              aria-live='polite'
            >
              <p className={styles.centerLabel}>Total spent</p>
              <p className={styles.centerValue} />
              <p className={styles.centerNote}>this month</p>
            </div>
          </div>

          <ul className={styles.legend} />
        </div>

        <footer className={styles.footer}>
          <svg
            className={styles.trend}
            viewBox='0 0 16 16'
            aria-hidden='true'
          >
            <path d='M3 5.5 8 10.5l5-5' />
          </svg>
          <p className={styles.insight}>
            <strong>12% less</strong> than September
          </p>
        </footer>
      </section>
    </main>
  );
}
