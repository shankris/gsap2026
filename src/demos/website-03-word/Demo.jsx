"use client";

// src/demos/website-03-word/Demo.jsx

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const PREFIX = "We make";
const WORDS = ["brands", "type", "motion", "websites", "objects", "noise"];

const WEIGHT = 720;
const HOLD = 1.3;
const BOUNCE = 0.45;
const GHOST = 0.05;
const SPEED = 1;
const LOOP = true;

const PRE_WEIGHT = 380;
const WD_MIN = 62;
const WD_MAX = 125;
const WD_BASE = 100;
const SAMPLES = 22;
const STEP = 36;
const RADIUS = 0.5 / Math.sin(((STEP / 2) * Math.PI) / 180);
const TICK = 0.78;
const SPIN = 2.1;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const mod = (i, n) => ((i % n) + n) % n;
const RAD = Math.PI / 180;

function mechEase(over, omega, back = 0) {
  const o = clamp(over, 0.0005, 0.6);
  const z = -Math.log(o) / Math.sqrt(Math.PI ** 2 + Math.log(o) ** 2);
  const wd = omega * Math.sqrt(1 - z * z);

  const f = (t) => 1 - Math.exp(-z * omega * t) * (Math.cos(wd * t) + ((z * omega) / wd) * Math.sin(wd * t));

  const end = f(1);
  const a = back > 0 ? 0.2 : 0;

  return (t) => {
    if (t >= 1) return 1;

    if (t < a) {
      const s = Math.sin(((t / a) * Math.PI) / 2);
      return -back * s * s;
    }

    const u = a ? (t - a) / (1 - a) : t;
    return -back + (1 + back) * (f(u) / end);
  };
}

export default function Demo() {
  const container = useRef(null);

  useLayoutEffect(() => {
    const root = container.current;
    if (!root) return;

    const line = root.querySelector("[data-line]");
    const prefixEl = root.querySelector("[data-prefix]");
    const reel = root.querySelector("[data-reel]");
    const dot = root.querySelector("[data-dot]");
    const dotInk = dot.firstElementChild;
    const sr = root.querySelector("[data-sr]");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const words = WORDS.map((w) => String(w).trim()).filter(Boolean);
    if (!words.length) words.push("things");

    const N = words.length;
    const wordWeight = clamp(WEIGHT, 100, 900);
    const fvs = (wd, wg) => `"wdth" ${wd.toFixed(2)}, "wght" ${wg}`;

    line.style.setProperty("--pre-weight", PRE_WEIGHT);
    line.style.setProperty("--word-weight", wordWeight);
    sr.textContent = `${PREFIX} ${words.join(", ")}.`;

    const clickEase = mechEase(0.14, 13, 0.06);

    // Prefix letters
    const letters = [...PREFIX].map((ch) => {
      const cell = document.createElement("span");
      const glyph = document.createElement("span");

      cell.className = styles.cell;
      glyph.className = styles.glyph;
      glyph.textContent = ch;

      cell.appendChild(glyph);
      prefixEl.appendChild(cell);

      return {
        cell,
        glyph,
        off: 0,
        x: 0,
        v: 0,
        y: 112,
        k: "",
        g: "",
      };
    });

    // Reel faces
    const faces = Array.from({ length: 7 }, () => {
      const el = document.createElement("span");
      el.className = styles.face;
      el.style.opacity = "0";
      reel.appendChild(el);

      return { el, word: -1, t: "", o: "", f: "" };
    });

    // Hidden text measurer
    const measurer = document.createElement("span");
    measurer.setAttribute("aria-hidden", "true");
    measurer.className = styles.measurer;
    line.appendChild(measurer);

    let S = 100;
    let preW = 0;
    let space = 0;
    let dotW = 0;
    let minNat = 1;
    const nat = [];
    const tables = [];

    let W = 0;
    let Wv = 0;
    let snap = true;
    let lastP = null;
    let blur = 0;
    let resizing = null;
    let timeline = null;

    const st = { p: 0, open: 0, dip: 0, fade: 1 };
    const zeta = clamp(1 - 0.72 * BOUNCE, 0.22, 1);

    function measure(text, fv) {
      measurer.style.fontVariationSettings = fv;
      measurer.textContent = text;
      return measurer.getBoundingClientRect().width;
    }

    function layout() {
      line.style.setProperty("--size", "100px");

      const pre100 = measure(PREFIX, fvs(WD_BASE, PRE_WEIGHT));
      const sp100 = measure(PREFIX + " ", fvs(WD_BASE, PRE_WEIGHT)) - pre100;

      const longest = Math.max(...words.map((w) => measure(w, fvs(WD_BASE, wordWeight))));

      const dot100 = measure(".", fvs(WD_BASE, wordWeight));
      const vw = window.innerWidth;
      const avail = vw * (vw < 700 ? 0.88 : 0.8);

      S = Math.max(14, Math.min(avail / ((pre100 + sp100 + longest + dot100) / 100), window.innerHeight * 0.2, 168));

      line.style.setProperty("--size", `${S.toFixed(2)}px`);

      measurer.style.fontVariationSettings = fvs(WD_BASE, PRE_WEIGHT);
      measurer.textContent = PREFIX;

      const node = measurer.firstChild;
      const left = measurer.getBoundingClientRect().left;
      const range = document.createRange();

      letters.forEach((letter, i) => {
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        letter.off = range.getBoundingClientRect().left - left;
      });

      preW = measurer.getBoundingClientRect().width;
      space = measure(PREFIX + " ", fvs(WD_BASE, PRE_WEIGHT)) - preW;
      dotW = measure(".", fvs(WD_BASE, wordWeight));

      nat.length = 0;
      tables.length = 0;

      words.forEach((word) => {
        nat.push(measure(word, fvs(WD_BASE, wordWeight)));

        const table = [];

        for (let i = 0; i < SAMPLES; i++) {
          const wd = lerp(WD_MIN, WD_MAX, i / (SAMPLES - 1));
          table.push({
            wd,
            w: measure(word, fvs(wd, wordWeight)),
          });
        }

        tables.push(table);
      });

      minNat = Math.min(...nat);

      reel.style.width = `${Math.ceil(Math.max(...nat) * 1.6 + S)}px`;

      reel.style.perspective = `${(S * 6).toFixed(1)}px`;

      snap = true;
    }

    function fit(table, width) {
      const first = table[0];
      const last = table[table.length - 1];

      if (width <= first.w) {
        return { wd: first.wd, s: Math.max(0, width / first.w) };
      }

      if (width >= last.w) {
        return { wd: last.wd, s: width / last.w };
      }

      let i = 1;

      while (i < table.length - 1 && table[i].w < width) i++;

      const a = table[i - 1];
      const b = table[i];

      return {
        wd: lerp(a.wd, b.wd, (width - a.w) / (b.w - a.w || 1)),
        s: 1,
      };
    }

    function widthAt(p) {
      const i = Math.floor(p);

      return lerp(nat[mod(i, N)], nat[mod(i + 1, N)], smooth(p - i));
    }

    function springs(dt) {
      const target = st.open * widthAt(st.p);

      if (snap || reduced) {
        W = target;
        Wv = 0;
      }

      const h = 1 / 240;
      let left = dt;

      const total = () => preW + (space + dotW) * clamp(W / (minNat * 0.5), 0, 1) + Math.max(0, W);

      while (left > 0.000001) {
        const d = Math.min(h, left);
        left -= d;

        if (!snap && !reduced) {
          const om = 12.5;
          Wv += (om * om * (target - W) - 2 * zeta * om * Wv) * d;
          W += Wv * d;
        }

        const x0 = -total() / 2;
        const z = clamp(zeta + 0.08, 0.22, 1);
        const link = 0.012 * S;
        let prev = 0;

        for (let i = letters.length - 1; i >= 0; i--) {
          const letter = letters[i];
          const goal = x0 + letter.off;

          if (snap || reduced) {
            letter.x = goal;
            letter.v = 0;
            continue;
          }

          const j = letters.length - 1 - i;
          const om = Math.max(9, 26 - j * 2.2);

          letter.v += (om * om * (goal - letter.x) - 2 * z * om * letter.v) * d;

          letter.x += letter.v * d;

          const off = letter.x - goal;
          const lim = clamp(off, prev - link, prev + link);

          if (lim !== off) {
            letter.x = goal + lim;
            letter.v *= 0.6;
          }

          prev = letter.x - goal;
        }
      }

      snap = false;
    }

    function render(time, deltaTime) {
      const dt = Math.min(0.05, (deltaTime || 16.7) / 1000) * SPEED;

      springs(dt);

      const speed = lastP === null || dt <= 0 ? 0 : Math.abs(st.p - lastP) / dt;

      lastP = st.p;

      blur = reduced ? 0 : lerp(blur, clamp(speed * 0.09, 0, 0.32), 1 - Math.exp(-dt * (speed * 0.09 > blur ? 30 : 9)));

      const ghost = Math.max(GHOST, blur);
      const w = Math.max(0, W);
      const k = clamp(w / (minNat * 0.5), 0, 1);
      const x0 = -(preW + (space + dotW) * k + w) / 2;
      const xs = x0 + preW + space * k;

      line.style.opacity = st.fade < 1 ? st.fade.toFixed(3) : "";

      letters.forEach((letter) => {
        const transform = `translate3d(${letter.x.toFixed(2)}px,0,0)`;

        if (transform !== letter.k) {
          letter.cell.style.transform = transform;
          letter.k = transform;
        }

        const glyphTransform = `translateY(${letter.y.toFixed(2)}%)`;

        if (glyphTransform !== letter.g) {
          letter.glyph.style.transform = glyphTransform;
          letter.g = glyphTransform;
        }
      });

      reel.style.transform = `translate3d(${xs.toFixed(2)}px,0,0)`;
      reel.style.perspectiveOrigin = `${(w / 2).toFixed(1)}px 50%`;

      dot.style.transform = `translate3d(${(xs + w).toFixed(2)}px,0,0)`;

      dotInk.style.transform = `translateY(${(st.dip * 0.05 * S).toFixed(2)}px) ` + `scale(${(k * (1 - st.dip * 0.08)).toFixed(3)},` + `${(k * (1 - st.dip * 0.16)).toFixed(3)})`;

      const r = RADIUS * S;
      const centre = Math.round(st.p);
      let used = 0;

      for (let n = centre - 3; n <= centre + 3; n++) {
        const th = (n - st.p) * STEP;
        if (Math.abs(th) >= 92) continue;

        const face = faces[used++];
        if (!face) break;

        const wi = mod(n, N);

        if (face.word !== wi) {
          face.el.textContent = words[wi];
          face.word = wi;
        }

        const a = Math.abs(th) / STEP;

        const opacity = (a <= 1 ? lerp(1, ghost, smooth(clamp((a - 0.22) / 0.78, 0, 1))) : ghost * clamp(Math.cos(th * RAD) / Math.cos(STEP * RAD), 0, 1)) * k;

        const ft = fit(tables[wi], w);

        if (a > 0.5) ft.s = Math.min(1, ft.s);

        const transform = `translateZ(${-r.toFixed(2)}px) ` + `rotateX(${(-th).toFixed(3)}deg) ` + `translateZ(${r.toFixed(2)}px) ` + `scaleX(${ft.s.toFixed(4)})`;

        if (transform !== face.t) {
          face.el.style.transform = transform;
          face.t = transform;
        }

        const o = opacity.toFixed(3);

        if (o !== face.o) {
          face.el.style.opacity = o;
          face.o = o;
        }

        const f = fvs(ft.wd, wordWeight);

        if (f !== face.f) {
          face.el.style.fontVariationSettings = f;
          face.f = f;
        }
      }

      for (let i = used; i < faces.length; i++) {
        if (faces[i].o !== "0") {
          faces[i].el.style.opacity = "0";
          faces[i].o = "0";
        }
      }
    }

    function nod(t) {
      timeline.fromTo(st, { dip: 0 }, { dip: 1, duration: 0.08, ease: "power2.out", immediateRender: false }, t);

      timeline.to(st, { dip: 0, duration: 0.7, ease: "elastic.out(1, 0.38)" }, t + 0.08);
    }

    function buildFull() {
      timeline = gsap.timeline({ repeat: LOOP ? -1 : 0 });

      const spinFrom = -Math.max(8, 2 * N);

      timeline.set(st, { p: spinFrom, open: 0, dip: 0, fade: 1 }, 0);
      timeline.set(letters, { y: 112 }, 0);

      timeline.fromTo(
        letters,
        { y: 112 },
        {
          y: 0,
          duration: 0.95,
          ease: "expo.out",
          stagger: 0.045,
          immediateRender: false,
        },
        0.15,
      );

      timeline.fromTo(st, { open: 0 }, { open: 1, duration: 0.7, ease: "power2.inOut", immediateRender: false }, 0.55);

      timeline.fromTo(
        st,
        { p: spinFrom },
        {
          p: 0,
          duration: SPIN,
          ease: mechEase(0.11 / -spinFrom, 8.5),
          immediateRender: false,
        },
        0.5,
      );

      nod(0.5 + SPIN * 0.52);

      let t = 0.5 + SPIN + HOLD * 0.6;

      for (let i = 1; i < N; i++) {
        timeline.fromTo(st, { p: i - 1 }, { p: i, duration: TICK, ease: clickEase, immediateRender: false }, t);

        nod(t + TICK * 0.36);
        t += TICK + HOLD;
      }

      if (!LOOP) {
        timeline.to({}, { duration: 0.01 }, t);
        return;
      }

      timeline.fromTo(st, { p: N - 1 }, { p: N - 1 + 1.6, duration: 0.9, ease: "power3.in", immediateRender: false }, t);

      timeline.fromTo(st, { open: 1 }, { open: 0, duration: 0.8, ease: "power3.inOut", immediateRender: false }, t + 0.25);

      timeline.fromTo(
        letters,
        { y: 0 },
        {
          y: 112,
          duration: 0.6,
          ease: "power3.in",
          stagger: { each: 0.04, from: "end" },
          immediateRender: false,
        },
        t + 0.85,
      );

      timeline.to({}, { duration: 0.35 }, t + 1.75);
    }

    function buildReduced() {
      timeline = gsap.timeline({ repeat: LOOP ? -1 : 0 });

      timeline.set(st, { p: 0, open: 1, dip: 0, fade: 0 }, 0);
      timeline.set(letters, { y: 0 }, 0);

      timeline.fromTo(st, { fade: 0 }, { fade: 1, duration: 0.6, ease: "power1.out", immediateRender: false }, 0.1);

      let t = 0.7 + HOLD;

      for (let i = 1; i < N; i++) {
        timeline.fromTo(st, { fade: 1 }, { fade: 0, duration: 0.35, ease: "power1.in", immediateRender: false }, t);

        timeline.set(st, { p: i }, t + 0.35);

        timeline.fromTo(st, { fade: 0 }, { fade: 1, duration: 0.45, ease: "power1.out", immediateRender: false }, t + 0.4);

        t += 0.85 + HOLD;
      }

      if (!LOOP) {
        timeline.to({}, { duration: 0.01 }, t);
        return;
      }

      timeline.fromTo(st, { fade: 1 }, { fade: 0, duration: 0.5, ease: "power1.in", immediateRender: false }, t);

      timeline.to({}, { duration: 0.5 }, t + 0.5);
    }

    function start() {
      layout();

      if (reduced) buildReduced();
      else buildFull();

      timeline.timeScale(clamp(SPEED, 0.05, 20));

      gsap.ticker.add(render);
      render(0, 0);
    }

    // Wait for available fonts before measuring.
    let active = true;

    const fontReady = document.fonts ? Promise.all([document.fonts.load(`${wordWeight} 100px "Archivo Variable"`, words.join(" ") + "."), document.fonts.load(`${PRE_WEIGHT} 100px "Archivo Variable"`, PREFIX), document.fonts.ready]).catch(() => {}) : Promise.resolve();

    fontReady.then(() => {
      if (active) start();
    });

    function handleResize() {
      if (resizing) resizing.kill();

      resizing = gsap.delayedCall(0.12, () => {
        if (!active) return;
        layout();
        render(0, 0);
      });
    }

    window.addEventListener("resize", handleResize);

    return () => {
      active = false;
      window.removeEventListener("resize", handleResize);

      if (resizing) resizing.kill();

      if (timeline) timeline.kill();

      gsap.ticker.remove(render);
      gsap.killTweensOf(st);
      gsap.killTweensOf(letters);

      // Remove elements created by the animation.
      prefixEl.replaceChildren();
      reel.replaceChildren();
      measurer.remove();
    };
  }, []);

  return (
    <main
      ref={container}
      className={styles.stage}
    >
      <h1
        className={styles.line}
        data-line
      >
        <span
          className={styles.sr}
          data-sr
        >
          We make brands.
        </span>

        <span
          className={styles.prefix}
          data-prefix
          aria-hidden='true'
        />
        <span
          className={styles.reel}
          data-reel
          aria-hidden='true'
        />
        <span
          className={styles.dot}
          data-dot
          aria-hidden='true'
        >
          <span className={styles.dotInk}>.</span>
        </span>
      </h1>
    </main>
  );
}
