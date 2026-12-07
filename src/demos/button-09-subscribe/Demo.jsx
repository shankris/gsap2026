"use client";

// src/demos/button-09-subscribe/Demo.jsx

import { useEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const COUNT = 48299;
const QUIET = 2.4;
const SVG = "http://www.w3.org/2000/svg";

export default function Demo() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const $ = (selector) => root.querySelector(selector);
    const btn = $("button");
    const bell = $("[data-bell]");
    const clapper = $("[data-clapper]");
    const icon = $("[data-icon]");
    const slash = $("[data-slash]");
    const light = $("[data-light]");
    const waves = $("[data-waves]");
    const countEl = $("[data-count]");
    const countText = $("[data-count-text]");
    const hint = $("[data-hint]");
    const live = $("[data-live]");
    const labels = Object.fromEntries([...root.querySelectorAll("[data-label]")].map((el) => [el.dataset.label, el]));

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const format = new Intl.NumberFormat("en-US");

    // Bell physics
    const P = [16, 5.6];
    const D = 3.4;
    const B = 17.6;
    const M = 0.18;
    const I = 1;
    const d = D / 19;
    const b = B / 19;
    const limit = 0.5;

    let th = 0,
      w = 0,
      ph = 0,
      wp = 0;
    let moving = false,
      held = false,
      push = 0;
    let number = COUNT;
    let shown = format.format(COUNT);
    let subscribed = false;
    let showing = "subscribe";
    let quiet;

    function step(h) {
      const wb = 2 * Math.PI * 2.2;
      const wc = 2 * Math.PI * 1.3;
      const G = wc * wc * b;
      const A = I + M * d * d;
      const K = wb * wb * A - M * d * G;
      const damp = (2 * A) / 0.8;
      const sn = Math.sin(th - ph);
      const cs = Math.cos(th - ph);
      const A12 = M * d * b * cs;
      const A22 = M * b * b;
      const drive = held ? -w * A * 18 - th * K * 2 : push > 0 ? Math.sign(w || 1) * K * 0.25 : 0;

      const r1 = -M * d * b * sn * wp * wp - K * Math.sin(th) - M * d * G * Math.sin(th) - damp * w + drive;

      const r2 = M * d * b * sn * w * w - M * b * G * Math.sin(ph) - (held ? 0.3 : 0.02) * (wp - w);

      const det = A * A22 - A12 * A12;
      w += ((r1 * A22 - A12 * r2) / det) * h;
      wp += ((A * r2 - A12 * r1) / det) * h;
      th += w * h;
      ph += wp * h;
      push = Math.max(0, push - h);

      const rel = ph - th;
      if (Math.abs(rel) > limit && (wp - w) * Math.sign(rel) > 0) {
        const vr = wp - w;
        const J = (-1.3 * vr) / (1 / A22 + 1 / A);
        wp += J / A22;
        w -= J / A;
        ph = th + Math.sign(rel) * limit;

        if (Math.abs(vr) > 2.2 && !held) {
          strike(Math.sign(rel), Math.min(1, Math.abs(vr) / 14));
        }
      }
    }

    function draw() {
      bell.setAttribute("transform", `rotate(${(th * 180) / Math.PI} ${P[0]} ${P[1]})`);
      clapper.setAttribute("transform", `rotate(${((ph - th) * 180) / Math.PI} ${P[0]} ${P[1] + D})`);

      const shift = Math.max(-6, Math.min(6, -th * 9));
      light.setAttribute("x1", 7 + shift);
      light.setAttribute("x2", 25 + shift);
    }

    function strike(side, power) {
      if (reduced) return;

      const k = icon.getBoundingClientRect().width / 32 || 0.94;
      const cx = (P[0] - 16 - 9 * Math.sin(th)) * k;
      const cy = (P[1] - 16 + 9 * Math.cos(th)) * k;

      for (let i = 0; i < 3; i++) {
        [side, -side].forEach((dir, j) => {
          const arc = document.createElementNS(SVG, "path");
          arc.setAttribute("class", styles.wave);
          waves.appendChild(arc);

          const radius = { value: 13 };
          const peak = power * (j ? 0.4 : 1) * (1 - i * 0.2);
          const spread = 0.55 - i * 0.06;

          gsap.to(radius, {
            value: 26 + 30 * power + i * 4,
            duration: 0.75,
            delay: i * 0.09,
            ease: "power2.out",
            onUpdate() {
              const a = (dir > 0 ? 0 : Math.PI) - spread;
              const x1 = cx + Math.cos(a) * radius.value;
              const y1 = cy + Math.sin(a) * radius.value;
              const x2 = cx + Math.cos(a + spread * 2) * radius.value;
              const y2 = cy + Math.sin(a + spread * 2) * radius.value;

              arc.setAttribute("d", `M${x1} ${y1}A${radius.value} ${radius.value} 0 0 1 ${x2} ${y2}`);
              arc.style.opacity = peak * Math.min(1, radius.value / 15) * (1 - (radius.value - 13) / (26 + 30 * power + i * 4 - 13));
            },
            onComplete: () => arc.remove(),
          });
        });
      }

      gsap.fromTo(btn, { x: side * 0.8 * power }, { x: 0, duration: 0.25, ease: "elastic.out(1, 0.3)" });
    }

    function tick(time, delta) {
      if (!moving) return;

      const dt = Math.min(delta / 1000, 1 / 30);
      const steps = Math.max(1, Math.ceil(dt * 600));

      for (let i = 0; i < steps; i++) step(dt / steps);
      draw();

      if (!push && Math.abs(th) < 0.002 && Math.abs(w) < 0.01 && Math.abs(ph) < 0.004 && Math.abs(wp) < 0.02) {
        th = w = ph = wp = 0;
        held = moving = false;
        draw();
      }
    }

    function ring() {
      if (reduced) return;
      held = false;
      w += (Math.sign(w) || 1) * 4.2;
      push = 0.5;
      moving = true;
    }

    function hush() {
      if (reduced) return;
      held = true;
      push = 0;
      moving = true;
    }

    // Number roller
    function makeDigit(value) {
      const el = document.createElement("span");
      el.className = styles.digit;
      el.textContent = value;
      return el;
    }

    function slots(value) {
      countEl.replaceChildren(
        ...[...value].map((char) => {
          const slot = document.createElement("span");
          slot.className = styles.slot;
          slot.appendChild(makeDigit(char));
          return slot;
        }),
      );
    }

    function roll(dir) {
      const value = format.format(number);
      countText.textContent = `${value} subscribers`;

      // Normalize any interrupted animation before starting another.
      gsap.killTweensOf(countEl.querySelectorAll("*"));
      slots(shown);

      if (reduced || value.length !== shown.length) {
        slots(value);
        shown = value;
        return;
      }

      [...value].forEach((char, i) => {
        if (char === shown[i]) return;

        const slot = countEl.children[i];
        const from = shown[i];
        const a = Number(from);
        const z = Number(char);
        const sequence = [from];

        if (!Number.isNaN(a) && !Number.isNaN(z)) {
          for (let v = a; v !== z; ) {
            v = (v + dir + 10) % 10;
            sequence.push(String(v));
          }
        } else {
          sequence.push(char);
        }

        const strip = document.createElement("span");
        strip.className = styles.strip;

        const digits = dir > 0 ? sequence : [...sequence].reverse();
        digits.forEach((digit) => strip.appendChild(makeDigit(digit)));
        slot.replaceChildren(strip);

        // Move by the measured height of one digit, never by a guessed value.
        const rowHeight = slot.getBoundingClientRect().height;
        const distance = (sequence.length - 1) * rowHeight;

        gsap.fromTo(
          strip,
          { y: dir > 0 ? 0 : -distance },
          {
            y: dir > 0 ? -distance : 0,
            duration: 0.45,
            delay: (value.length - 1 - i) * 0.035,
            ease: "power2.inOut",
            onComplete: () => slot.replaceChildren(makeDigit(char)),
          },
        );
      });

      shown = value;
    }

    // Text transitions
    function setLabel(name) {
      if (name === showing) return;

      const out = labels[showing];
      const into = labels[name];
      showing = name;
      gsap.killTweensOf([out, into]);

      if (reduced) {
        gsap.set(out, { visibility: "hidden" });
        gsap.set(into, { visibility: "visible", y: 0, opacity: 1 });
        return;
      }

      gsap.to(out, {
        y: -12,
        opacity: 0,
        duration: 0.18,
        onComplete: () => gsap.set(out, { visibility: "hidden" }),
      });

      gsap.fromTo(into, { visibility: "visible", y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.36, delay: 0.08, ease: "power3.out" });
    }

    function setHint(value) {
      if (hint.textContent === value) return;
      if (reduced) {
        hint.textContent = value;
        return;
      }

      gsap
        .timeline()
        .to(hint, { y: -4, opacity: 0, duration: 0.15 })
        .add(() => {
          hint.textContent = value;
        })
        .fromTo(
          hint,
          { y: 4, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.3,
            ease: "power3.out",
          },
        );
    }

    function toggle() {
      subscribed = !subscribed;
      btn.setAttribute("aria-pressed", String(subscribed));
      number += subscribed ? 1 : -1;
      roll(subscribed ? 1 : -1);
      btn.classList.remove(styles.offering);
      quiet?.kill();

      if (subscribed) {
        setLabel("subscribed");
        setHint("New videos will ring the bell.");
        live.textContent = "Subscribed. You will be notified of new videos.";

        gsap.killTweensOf([slash, icon]);
        gsap.to(slash, { strokeDashoffset: 1, opacity: 1, duration: reduced ? 0 : 0.2 });
        gsap.to(icon, { opacity: 1, rotation: 0, duration: reduced ? 0 : 0.2 });
        ring();

        if (!reduced) {
          gsap.timeline().to(btn, { scale: 0.95, duration: 0.08 }).to(btn, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.4)" });
        }
      } else {
        setLabel("subscribe");
        setHint("Unsubscribed. The bell is quiet.");
        live.textContent = "Unsubscribed.";
        hush();

        gsap
          .timeline()
          .to(slash, { strokeDashoffset: 0, opacity: 1, duration: reduced ? 0 : 0.35 })
          .to(icon, { opacity: 0.55, duration: reduced ? 0 : 0.3 }, "<");

        if (!reduced) {
          gsap.fromTo(icon, { rotation: -8, transformOrigin: "50% 20%" }, { rotation: 0, duration: 0.5, ease: "elastic.out(1, 0.35)" });
        }

        quiet = gsap.delayedCall(QUIET, () => {
          if (subscribed) return;
          gsap.to(slash, {
            strokeDashoffset: 1,
            duration: reduced ? 0 : 0.35,
            ease: "power2.in",
          });
          gsap.to(icon, { opacity: 1, duration: reduced ? 0 : 0.4 });
          setHint("Get a ring when a new video is out.");
        });
      }
    }

    function over(on) {
      btn.classList.toggle(styles.offering, subscribed && on);

      if (subscribed) {
        setLabel(on ? "unsubscribe" : "subscribed");
        gsap.to(slash, {
          strokeDashoffset: on ? 0 : 1,
          opacity: on ? 0.45 : 1,
          duration: reduced ? 0 : 0.3,
          overwrite: true,
        });
      } else if (on && !reduced && !moving) {
        w += 1.6;
        moving = true;
      }
    }

    const enter = (e) => {
      if (e.pointerType === "mouse") over(true);
    };
    const leave = (e) => {
      if (e.pointerType === "mouse") over(false);
    };
    const focus = () => {
      if (btn.matches(":focus-visible")) over(true);
    };
    const blur = () => over(false);
    const down = () => {
      if (!reduced) gsap.to(btn, { scale: 0.96, duration: 0.12, overwrite: true });
    };
    const up = () => {
      if (!reduced) gsap.to(btn, { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.45)", overwrite: true });
    };

    btn.addEventListener("click", toggle);
    btn.addEventListener("pointerenter", enter);
    btn.addEventListener("pointerleave", leave);
    btn.addEventListener("focus", focus);
    btn.addEventListener("blur", blur);
    btn.addEventListener("pointerdown", down);
    ["pointerup", "pointerleave", "pointercancel"].forEach((e) => btn.addEventListener(e, up));

    slots(shown);
    countText.textContent = `${shown} subscribers`;
    hint.textContent = "Get a ring when a new video is out.";
    draw();

    gsap.ticker.add(tick);
    if (!reduced) {
      gsap.from(root, {
        y: 24,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    }

    return () => {
      gsap.ticker.remove(tick);
      quiet?.kill();
      gsap.killTweensOf(root.querySelectorAll("*"));
      btn.removeEventListener("click", toggle);
      btn.removeEventListener("pointerenter", enter);
      btn.removeEventListener("pointerleave", leave);
      btn.removeEventListener("focus", focus);
      btn.removeEventListener("blur", blur);
      btn.removeEventListener("pointerdown", down);
      ["pointerup", "pointerleave", "pointercancel"].forEach((e) => btn.removeEventListener(e, up));
      waves.replaceChildren();
    };
  }, []);

  return (
    <main
      className={styles.stage}
      ref={rootRef}
    >
      <div className={styles.subscribe}>
        <div className={styles.row}>
          <button
            className={styles.button}
            type='button'
            aria-pressed='false'
            aria-label='Subscribe to the channel'
          >
            <span
              className={styles.bell}
              aria-hidden='true'
            >
              <svg
                className={styles.waves}
                viewBox='-90 -90 180 180'
                data-waves=''
              />
              <svg
                className={styles.icon}
                viewBox='0 0 32 32'
                data-icon=''
              >
                <defs>
                  <linearGradient
                    id='brass'
                    gradientUnits='userSpaceOnUse'
                    x1='7'
                    y1='0'
                    x2='25'
                    y2='0'
                    data-light=''
                  >
                    <stop
                      offset='0'
                      stopColor='#b07418'
                    />
                    <stop
                      offset='.45'
                      stopColor='#ffe1a1'
                    />
                    <stop
                      offset='1'
                      stopColor='#f2b544'
                    />
                  </linearGradient>
                </defs>
                <g data-bell=''>
                  <g data-clapper=''>
                    <path
                      className={styles.rod}
                      d='M16 9v15.6'
                    />
                    <circle
                      className={styles.ball}
                      cx='16'
                      cy='26.6'
                      r='2.7'
                    />
                  </g>
                  <path
                    className={styles.loop}
                    d='M14.2 5.6a1.8 1.8 0 1 1 3.6 0'
                  />
                  <path
                    className={styles.body}
                    d='M16 5.4c-5.4 0-8 4-8 8.8v4.6c0 2.3-1.3 3.7-2.8 4.6-.6.4-.3 1.3.4 1.3h20.8c.7 0 1-.9.4-1.3-1.5-.9-2.8-2.3-2.8-4.6v-4.6c0-4.8-2.6-8.8-8-8.8z'
                  />
                  <path
                    className={styles.shine}
                    d='M11.2 11.2c.7-1.8 2-2.9 3.4-3.3'
                  />
                </g>
                <path
                  className={styles.slash}
                  d='M5.4 4.6l21.8 23.6'
                  pathLength='1'
                  data-slash=''
                />
              </svg>
            </span>

            <span className={styles.labels}>
              <span
                className={styles.label}
                data-label='subscribe'
              >
                Subscribe
              </span>
              <span
                className={styles.label}
                data-label='subscribed'
              >
                Subscribed
              </span>
              <span
                className={`${styles.label} ${styles.labelOff}`}
                data-label='unsubscribe'
              >
                Unsubscribe
              </span>
            </span>
          </button>

          <dl className={styles.stat}>
            <dt>Subscribers</dt>
            <dd>
              <span
                className={styles.count}
                data-count=''
                aria-hidden='true'
              />
              <span
                className={styles.sr}
                data-count-text=''
              />
            </dd>
          </dl>
        </div>

        <p className={styles.hint}>
          <span data-hint='' />
        </p>
        <p
          className={styles.sr}
          aria-live='polite'
          data-live=''
        />
      </div>
    </main>
  );
}
