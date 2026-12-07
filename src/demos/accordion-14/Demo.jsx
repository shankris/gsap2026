"use client";

// src/demos/accordion-13/Demo.jsx

import { useEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const QUESTIONS = [
  ["Do I need to book?", "Lanes go in 45-minute sessions you can book up to a week ahead. If a lane is free you can just walk in: the board by the gate shows which ones."],
  ["Is the water heated?", "All year round: 25 degrees in the long pool and 30 in the shallow one. On cold mornings the steam rising off the water is half the fun."],
  ["What should I bring?", "A swim cap, a coin for the lockers and a towel, or borrow one at the desk. Flip-flops help on the deck when the tiles are cold."],
  ["Can kids swim alone?", "From eight years old, after a short swim test at the desk. Younger children swim with an adult, one grown-up for every two children."],
  ["What if it storms?", "We clear the water at the first rumble of thunder and wait half an hour after the last one. Your session goes straight back into your account."],
];

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const round = (v) => Math.round(v * 100) / 100;
const SVG = "http://www.w3.org/2000/svg";

function springOf(seconds, bounce) {
  const w = (2 * Math.PI) / Math.max(0.05, seconds);
  return { k: w * w, c: 2 * w * (1 - clamp(bounce, 0, 0.95)) };
}

export default function Demo() {
  const root = useRef(null);

  useEffect(() => {
    const faq = root.current;
    if (!faq) return;

    const body = faq.querySelector("[data-body]");
    const seams = faq.querySelector("[data-seams]");
    const lifts = faq.querySelector("[data-lifts]");
    const gradient = faq.querySelector("[data-gradient]");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const OPEN = 0.62;
    const BOUNCE = 0.14;
    const GAP = 16;
    const TEAR = 0.42;
    const HINT = 8;
    const ROUND = 22;
    const STEP = 1 / 240;
    const STUB = Math.max(9, GAP * 1.1);

    const MOVE = springOf(OPEN, BOUNCE);
    const PART = springOf(OPEN * 0.6, BOUNCE + 0.12);
    const EDGE = springOf(0.34, 0.6);
    const PINCH = springOf(0.24, 0.1);

    const items = [...faq.querySelectorAll("[data-item]")].map((el) => ({
      el,
      q: el.querySelector(".faq__q"),
      ans: el.querySelector(".faq__a"),
      inner: el.querySelector(".faq__inner"),
      chev: el.querySelector(".faq__chev path"),
      open: false,
      rowH: 80,
      H: 0,
      a: { x: 0, v: 0 },
      y: 0,
      bottom: 0,
      pressX: null,
      fade: null,
      drawn: { y: NaN, cut: NaN, chev: NaN },
      lift: lifts.appendChild(document.createElementNS(SVG, "path")),
    }));

    const n = items.length;
    const bounds = items.slice(1).map(() => {
      const line = document.createElementNS(SVG, "line");
      line.setAttribute("class", "faq__seam");
      seams.appendChild(line);
      return {
        g: { x: 0, v: 0 },
        p: 0,
        broken: false,
        s: { x: 0, v: 0 },
        reach: false,
        pinch: { x: 0, v: 0 },
        hint: 0,
        c: 0.5,
        tw: null,
        dir: 0,
        hold: 0,
        line,
      };
    });

    const wants = (b) => items[b].open || items[b + 1].open;
    const gapFor = (bd, b) => (wants(b) ? GAP : bd.hold);
    const R = ROUND;
    let W = 0;
    let INSET = 28;
    let measuredW = -1;
    let awake = false;
    let tickerAdded = false;

    function measure() {
      W = faq.clientWidth;
      measuredW = W;
      INSET = parseFloat(getComputedStyle(items[0].q).paddingLeft) || 28;

      let rows = 0;
      let most = 0;

      items.forEach((it) => {
        it.rowH = it.el.querySelector(".faq__head").offsetHeight;
        const was = it.ans.hidden;
        it.ans.hidden = false;
        it.H = it.ans.offsetHeight;
        it.ans.hidden = was;
        rows += it.rowH;
        most = Math.max(most, it.H);
        it.drawn.cut = NaN;
      });

      const room = rows + most + Math.min(2, n - 1) * GAP;
      faq.style.height = `${Math.ceil(room + 2)}px`;
      gradient.setAttribute("y2", Math.ceil(room));
    }

    function spring(s, target, sp, h, floor) {
      s.v += (-sp.k * (s.x - target) - sp.c * s.v) * h;
      s.x += s.v * h;
      if (floor !== undefined && s.x < floor) {
        s.x = floor;
        if (s.v < 0) s.v = 0;
      }
    }

    const atRest = (s, target) => Math.abs(s.x - target) < 0.02 && Math.abs(s.v) < 0.05;

    const reachFor = (bd) => (bd.broken && bd.reach ? bd.g.x * 0.6 : 0);

    function wake() {
      if (awake || reduced) return;
      awake = true;
      if (!tickerAdded) {
        gsap.ticker.add(tick);
        tickerAdded = true;
      }
    }

    function tearTo(bd, to) {
      const dir = to > 0 ? 1 : -1;
      if (bd.dir === dir && bd.tw) return;

      bd.tw?.kill();
      bd.tw = null;
      bd.dir = dir;

      if (reduced || bd.p === to) {
        bd.p = to;
        if (to === 1) snap(bd);
        return;
      }

      bd.tw = gsap.to(bd, {
        p: to,
        duration: dir > 0 ? TEAR * (1 - bd.p) : 0.36 * bd.p,
        ease: dir > 0 ? "power2.in" : "power3.out",
        onComplete: () => {
          bd.tw = null;
          if (to === 1) snap(bd);
          wake();
        },
      });
    }

    function snap(bd) {
      bd.broken = true;
      bd.reach = false;
      bd.p = 1;
      bd.s.x = reduced ? 0 : bd.g.x * 0.62;
      bd.s.v = 0;
      if (!reduced) bd.g.v += 90;
    }

    function join(bd) {
      bd.broken = false;
      bd.reach = false;
      bd.s.x = bd.s.v = 0;
      bd.p = 1;
      bd.dir = 0;
      tearTo(bd, 0);
    }

    function steer() {
      bounds.forEach((bd, b) => {
        if (wants(b)) {
          bd.reach = false;
          if (!bd.broken) tearTo(bd, 1);
        } else if (!bd.broken) tearTo(bd, 0);
      });
    }

    const centre = (bd) => clamp(bd.c * W, R + STUB + 2, W - R - STUB - 2);
    const slitLeft = (bd) => Math.max(bd.p * centre(bd), bd.pinch.x * HINT);
    const slitRight = (bd) => Math.max(bd.p * (W - centre(bd)), bd.pinch.x * HINT);

    function rightSide(bd, yA, yB) {
      const L = slitRight(bd);
      if (L < 0.05) return "";
      const t = Math.max(0, yB - yA) / 2;
      const tx = Math.min(t, L);
      const rc = clamp(L - tx, 0, R);
      const x = W - L + tx;
      return `L${W} ${round(yA - rc)}A${rc} ${rc} 0 0 1 ${round(W - rc)} ${round(yA)}L${round(x)} ${round(yA)}A${round(tx)} ${round(t)} 0 0 0 ${round(x)} ${round(yB)}L${round(W - rc)} ${round(yB)}A${rc} ${rc} 0 0 1 ${W} ${round(yB + rc)}`;
    }

    function leftSide(bd, yA, yB) {
      const L = slitLeft(bd);
      if (L < 0.05) return "";
      const t = Math.max(0, yB - yA) / 2;
      const tx = Math.min(t, L);
      const rc = clamp(L - tx, 0, R);
      const x = L - tx;
      return `L0 ${round(yB + rc)}A${rc} ${rc} 0 0 1 ${round(rc)} ${round(yB)}L${round(x)} ${round(yB)}A${round(tx)} ${round(t)} 0 0 0 ${round(x)} ${round(yA)}L${round(rc)} ${round(yA)}A${rc} ${rc} 0 0 1 0 ${round(yA - rc)}`;
    }

    function stub(bd, y, dir) {
      const s = bd.s.x;
      if (Math.abs(s) < 0.05) return "";
      const c = centre(bd);
      const w = dir * STUB;
      const h = y + dir * s;
      return `L${round(c + w)} ${round(y)}C${round(c + w * 0.45)} ${round(y)} ${round(c + w * 0.32)} ${round(h)} ${round(c)} ${round(h)}C${round(c - w * 0.32)} ${round(h)} ${round(c - w * 0.45)} ${round(y)} ${round(c - w)} ${round(y)}`;
    }

    function piece(i0, i1) {
      const top = items[i0].y;
      const bot = items[i1].bottom;
      let d = `M0 ${round(top + R)}A${R} ${R} 0 0 1 ${R} ${round(top)}`;
      if (i0 > 0) d += stub(bounds[i0 - 1], top, -1);
      d += `L${round(W - R)} ${round(top)}A${R} ${R} 0 0 1 ${W} ${round(top + R)}`;
      for (let i = i0; i < i1; i++) d += rightSide(bounds[i], items[i].bottom, items[i + 1].y);
      d += `L${W} ${round(bot - R)}A${R} ${R} 0 0 1 ${round(W - R)} ${round(bot)}`;
      if (i1 < n - 1) d += stub(bounds[i1], bot, 1);
      d += `L${R} ${round(bot)}A${R} ${R} 0 0 1 0 ${round(bot - R)}`;
      for (let i = i1 - 1; i >= i0; i--) d += leftSide(bounds[i], items[i].bottom, items[i + 1].y);
      return `${d}Z`;
    }

    function card() {
      let d = "";
      let from = 0;
      for (let i = 0; i < n; i++) {
        if (i === n - 1 || bounds[i].broken) {
          d += piece(from, i);
          from = i + 1;
        }
      }
      return d;
    }

    function chevron(path, o) {
      const tip = 8.5 - 7 * o;
      const ends = 1.5 + 7 * o;
      path.setAttribute("d", `M1.5 ${round(ends)}L8 ${round(tip)}L14.5 ${round(ends)}`);
    }

    function paint() {
      let y = 0;
      items.forEach((it, i) => {
        it.y = y;
        it.bottom = y + it.rowH + Math.max(0, it.a.x);
        y = it.bottom + (i < n - 1 ? bounds[i].g.x : 0);
      });

      items.forEach((it) => {
        const ty = round(it.y);
        if (ty !== it.drawn.y) {
          it.el.style.transform = `translate3d(0,${ty}px,0)`;
          it.drawn.y = ty;
        }

        if (!it.ans.hidden) {
          const cut = round(Math.max(0, it.H - Math.max(0, it.a.x)));
          if (cut !== it.drawn.cut) {
            it.ans.style.clipPath = `inset(0 0 ${cut}px 0)`;
            it.drawn.cut = cut;
          }
        }

        const o = it.H > 0 ? clamp(it.a.x / it.H, -0.15, 1.15) : 0;
        if (round(o) !== it.drawn.chev) {
          chevron(it.chev, o);
          it.drawn.chev = round(o);
        }

        const lift = clamp(o, 0, 1);
        if (lift > 0.01) {
          const x0 = 14,
            x1 = W - 14,
            top = it.y + 6,
            bot = it.bottom;
          it.lift.setAttribute("d", `M${x0} ${round(top + R)}A${R} ${R} 0 0 1 ${x0 + R} ${round(top)}L${round(x1 - R)} ${round(top)}A${R} ${R} 0 0 1 ${round(x1)} ${round(top + R)}L${round(x1)} ${round(bot - R)}A${R} ${R} 0 0 1 ${round(x1 - R)} ${round(bot)}L${x0 + R} ${round(bot)}A${R} ${R} 0 0 1 ${x0} ${round(bot - R)}Z`);
          it.lift.setAttribute("opacity", round(lift));
        } else it.lift.setAttribute("opacity", "0");
      });

      body.setAttribute("d", card());

      bounds.forEach((bd, b) => {
        const yA = items[b].bottom,
          yB = items[b + 1].y;
        const x1 = Math.max(slitLeft(bd) + 6, INSET);
        const x2 = Math.min(W - slitRight(bd) - 6, W - INSET);
        const alpha = bd.broken ? 0 : (1 - bd.p) ** 2;
        if (alpha < 0.02 || x2 - x1 < 1) {
          bd.line.setAttribute("opacity", "0");
          return;
        }
        const my = round((yA + yB) / 2);
        bd.line.setAttribute("x1", round(x1));
        bd.line.setAttribute("x2", round(x2));
        bd.line.setAttribute("y1", my);
        bd.line.setAttribute("y2", my);
        bd.line.setAttribute("opacity", round(alpha));
      });
    }

    function still() {
      if (items.some((it) => !atRest(it.a, it.open ? it.H : 0))) return false;
      if (bounds.some((bd, b) => bd.tw || (bd.broken && !wants(b)) || !atRest(bd.g, gapFor(bd, b)) || !atRest(bd.s, reachFor(bd)) || !atRest(bd.pinch, bd.broken ? 0 : bd.hint))) return false;

      items.forEach((it) => {
        it.a.x = it.open ? it.H : 0;
        it.a.v = 0;
      });
      bounds.forEach((bd, b) => {
        bd.g.x = gapFor(bd, b);
        bd.g.v = bd.s.x = bd.s.v = 0;
      });
      paint();
      return true;
    }

    function hideAnswer(it) {
      it.fade?.kill();
      it.ans.hidden = true;
      it.ans.style.clipPath = "";
      it.drawn.cut = NaN;
    }

    function showAnswer(it) {
      const wasHidden = it.ans.hidden;
      it.ans.hidden = false;
      it.drawn.cut = NaN;
      it.fade?.kill();
      if (wasHidden) gsap.set(it.inner, { opacity: 0, y: -10, filter: "blur(6px)" });
      it.fade = gsap.to(it.inner, {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        duration: reduced ? 0 : OPEN * 0.9,
        delay: wasHidden && !reduced ? OPEN * 0.15 : 0,
        ease: "power3.out",
      });
    }

    function fadeAnswer(it) {
      it.fade?.kill();
      if (reduced) return;
      it.fade = gsap.to(it.inner, {
        opacity: 0,
        y: -4,
        filter: "blur(4px)",
        duration: 0.2,
        ease: "power2.in",
      });
    }

    function setOpen(it, value) {
      it.open = value;
      it.q.setAttribute("aria-expanded", String(value));
      if (value) showAnswer(it);
      else fadeAnswer(it);
    }

    function settle() {
      items.forEach((it) => {
        it.a.x = it.open ? it.H : 0;
        it.a.v = 0;
        if (!it.open) hideAnswer(it);
      });
      bounds.forEach((bd, b) => {
        const split = wants(b);
        bd.tw?.kill();
        bd.tw = null;
        bd.dir = 0;
        bd.g.x = split ? GAP : 0;
        bd.g.v = bd.s.x = bd.s.v = 0;
        bd.broken = split;
        bd.p = split ? 1 : 0;
        bd.reach = false;
        bd.pinch.x = 0;
      });
      paint();
    }

    function choose(i, at = 0.5) {
      const it = items[i];
      const opening = !it.open;
      if (opening)
        items.forEach((other) => {
          if (other !== it && other.open) setOpen(other, false);
        });

      [i - 1, i].forEach((b) => {
        const bd = bounds[b];
        if (bd && !bd.broken && bd.p < 0.02) bd.c = at;
      });

      setOpen(it, opening);
      steer();
      if (reduced) settle();
      wake();
    }

    function hint(i, value) {
      if (reduced || HINT <= 0) return;
      bounds.forEach((bd, b) => {
        if (b === i - 1 || b === i) bd.hint = value;
        else if (value > 0) bd.hint = 0;
      });
      wake();
    }

    function tick(time, deltaMs) {
      let dt = Math.min(deltaMs / 1000, 1 / 30);
      while (dt > 1e-6) {
        const h = Math.min(dt, STEP);
        dt -= h;
        items.forEach((it) => spring(it.a, it.open ? it.H : 0, MOVE, h, 0));
        bounds.forEach((bd, b) => {
          spring(bd.g, gapFor(bd, b), PART, h, 0);
          spring(bd.pinch, bd.broken ? 0 : bd.hint, PINCH, h, 0);
          spring(bd.s, reachFor(bd), EDGE, h);
        });
      }

      bounds.forEach((bd, b) => {
        if (!bd.broken || wants(b) || bd.hold) return;
        if (!bd.reach && bd.g.x < GAP * 0.6) bd.reach = true;
        if ((bd.reach && bd.s.x * 2 >= bd.g.x - 0.3) || bd.g.x < 0.6) join(bd);
      });

      items.forEach((it) => {
        if (!it.open && !it.ans.hidden && it.a.x <= 0.01) hideAnswer(it);
      });

      paint();
      if (still()) {
        awake = false;
        gsap.ticker.remove(tick);
        tickerAdded = false;
      }
    }

    const handlers = [];

    items.forEach((it, i) => {
      const down = (e) => {
        const r = faq.getBoundingClientRect();
        it.pressX = (e.clientX - r.left) / r.width;
        hint(i, 1.6);
      };
      const enter = (e) => {
        if (e.pointerType === "mouse") hint(i, 1);
      };
      const up = (e) => hint(i, e.pointerType === "mouse" ? 1 : 0);
      const leave = () => hint(i, 0);
      const click = (e) => {
        const at = e.detail > 0 && it.pressX !== null ? it.pressX : 0.5;
        it.pressX = null;
        choose(i, at);
      };

      it.q.addEventListener("pointerdown", down);
      it.q.addEventListener("pointerenter", enter);
      it.q.addEventListener("pointerup", up);
      it.q.addEventListener("pointerleave", leave);
      it.q.addEventListener("pointercancel", leave);
      it.q.addEventListener("click", click);

      handlers.push(() => {
        it.q.removeEventListener("pointerdown", down);
        it.q.removeEventListener("pointerenter", enter);
        it.q.removeEventListener("pointerup", up);
        it.q.removeEventListener("pointerleave", leave);
        it.q.removeEventListener("pointercancel", leave);
        it.q.removeEventListener("click", click);
      });
    });

    const keydown = (e) => {
      const k = items.findIndex((it) => it.q === e.target);
      if (k < 0) return;
      const to = {
        ArrowDown: (k + 1) % n,
        ArrowUp: (k - 1 + n) % n,
        Home: 0,
        End: n - 1,
      }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      items[to].q.focus();
    };

    faq.addEventListener("keydown", keydown);

    const resize = new ResizeObserver(() => {
      if (faq.clientWidth === measuredW) return;
      measure();
      paint();
    });
    resize.observe(faq);

    measure();
    paint();

    return () => {
      handlers.forEach((fn) => fn());
      faq.removeEventListener("keydown", keydown);
      resize.disconnect();
      gsap.ticker.remove(tick);
      bounds.forEach((bd) => bd.tw?.kill());
      items.forEach((it) => it.fade?.kill());
      gsap.killTweensOf(items.map((it) => it.inner));
      lifts.replaceChildren();
      seams.replaceChildren();
    };
  }, []);

  return (
    <main className={styles.stage}>
      <div
        className='faq'
        ref={root}
        data-faq
      >
        <svg
          className='faq__shape'
          aria-hidden='true'
        >
          <defs>
            <linearGradient
              id='faq-water'
              x1='0'
              y1='0'
              x2='0'
              y2='600'
              data-gradient
            >
              <stop
                offset='0'
                className='faq__stop-top'
              />
              <stop
                offset='1'
                className='faq__stop-deep'
              />
            </linearGradient>
            <filter
              id='faq-lift'
              x='-20%'
              y='-20%'
              width='140%'
              height='150%'
            >
              <feDropShadow
                className='faq__shadow-far'
                dx='0'
                dy='14'
                stdDeviation='14'
              />
              <feDropShadow
                className='faq__shadow-near'
                dx='0'
                dy='2'
                stdDeviation='1.5'
              />
            </filter>
            <filter
              id='faq-float'
              x='-30%'
              y='-40%'
              width='160%'
              height='220%'
            >
              <feGaussianBlur
                in='SourceAlpha'
                stdDeviation='14'
              />
              <feOffset
                dy='16'
                result='soft'
              />
              <feFlood className='faq__float' />
              <feComposite
                in2='soft'
                operator='in'
              />
            </filter>
          </defs>
          <g
            filter='url(#faq-float)'
            data-lifts
          />
          <path
            fill='url(#faq-water)'
            filter='url(#faq-lift)'
            data-body
          />
          <g data-seams />
        </svg>

        {QUESTIONS.map(([question, answer], i) => (
          <div
            className='faq__item'
            data-item
            key={question}
          >
            <h3 className='faq__head'>
              <button
                className='faq__q'
                type='button'
                aria-expanded='false'
                aria-controls={`faq-a${i + 1}`}
              >
                <span className='faq__text'>{question}</span>
                <svg
                  className='faq__chev'
                  viewBox='0 0 16 10'
                  aria-hidden='true'
                >
                  <path />
                </svg>
              </button>
            </h3>
            <div
              className='faq__a'
              id={`faq-a${i + 1}`}
              role='region'
              hidden
            >
              <div className='faq__inner'>
                <p>{answer}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
