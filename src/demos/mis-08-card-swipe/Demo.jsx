"use client";

// src/demos/mis-08-card-swipe/Demo.jsx

import { useEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const plans = [
  { title: "Sunrise hike", tag: "Outdoors", meta: "Sat 6:10 am · 2 h", bg: "#ffdcc6", ink: "#3d1608", art: "sun" },
  { title: "Pottery class", tag: "Workshop", meta: "Sat 11 am · €35", bg: "#f0dfd1", ink: "#3b2014", art: "vase" },
  { title: "Night market", tag: "Food", meta: "Sat 7 pm · free", bg: "#222a5c", ink: "#ffffff", art: "bowl" },
  { title: "Jazz in the park", tag: "Music", meta: "Sun 5 pm · free", bg: "#d0eacf", ink: "#14321b", art: "record" },
  { title: "Lake swim", tag: "Outdoors", meta: "Sun 9 am · 1 h", bg: "#c8ecf2", ink: "#0c3640", art: "waves" },
  { title: "Old town walk", tag: "Culture", meta: "Sun 3 pm · €12", bg: "#e4dbfd", ink: "#271a63", art: "arches" },
];

function Artwork({ type }) {
  return (
    <svg
      className={styles.art}
      viewBox='0 0 320 200'
      aria-hidden='true'
    >
      {type === "sun" && (
        <>
          <circle
            className='sunArt'
            cx='160'
            cy='134'
            r='56'
            fill='#ff7a3d'
          />
          <path
            d='M0 150C50 120 104 118 168 148S276 130 320 138V200H0Z'
            fill='#f2a27b'
          />
          <path
            d='M0 174C70 148 150 154 214 176S296 168 320 172V200H0Z'
            fill='#e0693d'
          />
        </>
      )}
      {type === "vase" && (
        <>
          <ellipse
            cx='160'
            cy='178'
            rx='96'
            ry='13'
            fill='#dcbca6'
          />
          <path
            d='M131 172C112 156 106 128 120 106C130 91 140 82 137 60H183C180 82 190 91 200 106C214 128 208 156 189 172Z'
            fill='#bb633b'
          />
          <path
            className='vaseShine'
            d='M137 60H153L145 172H131Z'
            fill='#fff'
            opacity='.24'
          />
          <path
            d='M133 50H187V62H133Z'
            fill='#9a4c2b'
          />
        </>
      )}
      {type === "bowl" && (
        <>
          <g
            className='steamArt'
            fill='none'
            stroke='#fff'
            strokeWidth='4'
            strokeLinecap='round'
            opacity='.55'
          >
            <path d='M130 96c-8-10 8-16 0-26s8-16 0-26' />
            <path d='M160 90c-8-10 8-16 0-26s8-16 0-26' />
            <path d='M190 96c-8-10 8-16 0-26s8-16 0-26' />
          </g>
          <path
            d='M84 112H236C236 152 204 176 160 176S84 152 84 112Z'
            fill='#ffcf5a'
          />
          <path
            d='M96 113H224'
            stroke='#e7a52a'
            strokeWidth='7'
            strokeLinecap='round'
          />
          <path
            d='M204 62L256 104M218 56L264 100'
            stroke='#f3ede2'
            strokeWidth='5'
            strokeLinecap='round'
          />
        </>
      )}
      {type === "record" && (
        <>
          <g className='recordArt'>
            <circle
              cx='160'
              cy='104'
              r='78'
              fill='#1d3a24'
            />
            <g
              fill='none'
              stroke='#fff'
              strokeOpacity='.12'
              strokeWidth='2'
            >
              <circle
                cx='160'
                cy='104'
                r='66'
              />
              <circle
                cx='160'
                cy='104'
                r='54'
              />
              <circle
                cx='160'
                cy='104'
                r='42'
              />
            </g>
            <circle
              cx='160'
              cy='104'
              r='24'
              fill='#f3b23c'
            />
            <path
              d='M160 86V96'
              stroke='#1d3a24'
              strokeWidth='3.5'
              strokeLinecap='round'
            />
          </g>
          <path
            d='M252 26C266 58 266 84 236 116'
            fill='none'
            stroke='#14321b'
            strokeWidth='7'
            strokeLinecap='round'
          />
        </>
      )}
      {type === "waves" && (
        <>
          <g
            fill='none'
            strokeWidth='7'
            strokeLinecap='round'
          >
            <path
              className='waveArt'
              d='M-80 92q20-14 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0'
              stroke='#7fcbd8'
            />
            <path
              className='waveArt'
              d='M-80 124q20-14 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0'
              stroke='#3aa7bb'
            />
            <path
              className='waveArt'
              d='M-80 156q20-14 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0'
              stroke='#1d7f93'
            />
          </g>
        </>
      )}
      {type === "arches" && (
        <>
          <g
            fill='none'
            stroke='#4b36b8'
            strokeWidth='9'
            strokeLinejoin='round'
          >
            <path d='M30 180V120a30 30 0 0 1 60 0V180' />
            <path d='M100 180V120a30 30 0 0 1 60 0V180' />
            <path d='M170 180V120a30 30 0 0 1 60 0V180' />
            <path d='M240 180V120a30 30 0 0 1 60 0V180' />
            <path
              d='M18 80H302'
              strokeLinecap='round'
            />
          </g>
        </>
      )}
    </svg>
  );
}

export default function Demo() {
  const root = useRef(null);

  useEffect(() => {
    const el = root.current;
    const deckEl = el.querySelector(`.${styles.deck}`);
    const doneEl = el.querySelector(`.${styles.done}`);
    const listEl = el.querySelector(`.${styles.doneList}`);
    const countEl = el.querySelector(`.${styles.count}`);
    const keptEl = el.querySelector(`.${styles.doneCount}`);
    const skipBtn = el.querySelector(`.${styles.skip}`);
    const keepBtn = el.querySelector(`.${styles.keep}`);
    const undoBtn = el.querySelector(`.${styles.undo}`);
    const againBtn = el.querySelector(`.${styles.again}`);
    const live = el.querySelector(`.${styles.live}`);

    const THROW = 110,
      FLICK = 650,
      TILT = 0.07;
    const SPRING = [260, 0.62],
      DEPTH = [0.05, 16];
    const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups = [];
    const listen = (target, event, fn, options) => {
      target.addEventListener(event, fn, options);
      cleanups.push(() => target.removeEventListener(event, fn, options));
    };

    const cards = [...deckEl.querySelectorAll(`.${styles.card}`)].map((node, i) => {
      const keep = node.querySelector(`.${styles.keepStamp}`);
      const skip = node.querySelector(`.${styles.skipStamp}`);
      gsap.set(keep, { rotation: -12 });
      gsap.set(skip, { rotation: 12 });

      return {
        el: node,
        i,
        title: plans[i].title,
        bg: plans[i].bg,
        ink: plans[i].ink,
        x: 0,
        y: 0,
        r: 0,
        vx: 0,
        vy: 0,
        vr: 0,
        d: i,
        dv: 0,
        mode: "rest",
        fromDrag: false,
        grab: 1,
        busy: false,
        setX: gsap.quickSetter(node, "x", "px"),
        setY: gsap.quickSetter(node, "y", "px"),
        setR: gsap.quickSetter(node, "rotation", "deg"),
        setSX: gsap.quickSetter(node, "scaleX"),
        setSY: gsap.quickSetter(node, "scaleY"),
        setO: gsap.quickSetter(node, "opacity"),
        keepO: gsap.quickSetter(keep, "opacity"),
        skipO: gsap.quickSetter(skip, "opacity"),
        keepSX: gsap.quickSetter(keep, "scaleX"),
        keepSY: gsap.quickSetter(keep, "scaleY"),
        skipSX: gsap.quickSetter(skip, "scaleX"),
        skipSY: gsap.quickSetter(skip, "scaleY"),
      };
    });

    let deck = [...cards],
      thrown = [],
      kept = [],
      hold = null;
    let awake = false;

    const topCard = () => deck[0] || null;
    const progress = () => {
      const c = topCard();
      return c && (c.mode === "drag" || (c.mode === "back" && c.fromDrag)) ? Math.min(1, Math.hypot(c.x, c.y) / THROW) : 0;
    };

    function step(dt) {
      const p = progress();
      let above = 0;

      deck.forEach((c, k) => {
        const target = k === 0 ? 0 : above - p;
        if (c.mode !== "wait") above++;
        if (REDUCED) {
          c.d = target;
          c.dv = 0;
          return;
        }
        c.dv += (-340 * (c.d - target) - 2 * 0.82 * Math.sqrt(340) * c.dv) * dt;
        c.d += c.dv * dt;
      });

      cards.forEach((c) => {
        if (c.mode === "back") {
          const k = SPRING[0];
          const damp = 2 * (c.fromDrag ? SPRING[1] : Math.max(SPRING[1], 0.78)) * Math.sqrt(k);
          c.vx += (-k * c.x - damp * c.vx) * dt;
          c.vy += (-k * c.y - damp * c.vy) * dt;
          c.vr += (-k * c.r - damp * c.vr) * dt;
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          c.r += c.vr * dt;
        } else if (c.mode === "fly") {
          c.vy += 1400 * dt;
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          c.r += c.vr * dt;
        }
      });
    }

    function render() {
      const t = topCard();
      const p = t && (t.mode === "drag" || t.fromDrag) ? t.x / THROW : 0;
      keepBtn.style.setProperty("--p", Math.max(0, Math.min(1, p)));
      skipBtn.style.setProperty("--p", Math.max(0, Math.min(1, -p)));

      cards.forEach((c) => {
        if (c.mode === "gone") return;
        const k = deck.indexOf(c),
          d = k < 0 ? 0 : c.d;
        c.setX(c.x);
        c.setY(c.y + DEPTH[1] * d);
        c.setR(c.r);
        c.setSX(1 - DEPTH[0] * d);
        c.setSY(1 - DEPTH[0] * d);
        const opacity = k < 0 ? 1 : Math.min(1, Math.max(0, 3 - d));
        c.setO(opacity);
        c.el.style.visibility = opacity < 0.01 ? "hidden" : "";
        c.el.style.pointerEvents = k === 0 ? "" : "none";
        c.el.style.zIndex = k < 0 ? 200 : 100 - k;

        const said = c.mode === "drag" || c.mode === "fly" || c.fromDrag ? c.x / THROW : 0;
        const a = Math.max(0, Math.min(1, said));
        const b = Math.max(0, Math.min(1, -said));
        c.keepO(a);
        c.skipO(b);
        c.keepSX(1.35 - 0.35 * a);
        c.keepSY(1.35 - 0.35 * a);
        c.skipSX(1.35 - 0.35 * b);
        c.skipSY(1.35 - 0.35 * b);
      });
    }

    function settled() {
      return cards.every((c) => {
        if (["drag", "fly", "wait"].includes(c.mode)) return false;
        if (c.mode === "back" && (Math.abs(c.x) > 0.3 || Math.abs(c.y) > 0.3 || Math.abs(c.r) > 0.05 || Math.hypot(c.vx, c.vy) > 4)) return false;
        const k = deck.indexOf(c);
        return k < 0 || (Math.abs(c.d - k) < 0.002 && Math.abs(c.dv) < 0.01);
      });
    }

    function tick(_, delta) {
      const dt = Math.min(0.05, delta / 1000);
      const n = Math.max(1, Math.ceil(dt / 0.004));
      for (let i = 0; i < n; i++) step(dt / n);

      const box = deckEl.getBoundingClientRect();
      cards.forEach((c) => {
        if (c.mode !== "fly") return;
        const x = box.left + box.width / 2 + c.x;
        const y = box.top + box.height / 2 + c.y;
        if (Math.abs(x - innerWidth / 2) > innerWidth / 2 + box.width || y > innerHeight + box.height) {
          c.mode = "gone";
          c.el.style.visibility = "hidden";
        }
      });

      if (settled()) {
        cards.forEach((c) => {
          if (c.mode === "back") {
            c.mode = "rest";
            c.x = c.y = c.r = c.vx = c.vy = c.vr = 0;
          }
          const k = deck.indexOf(c);
          if (k >= 0) {
            c.d = k;
            c.dv = 0;
          }
        });
        render();
        gsap.ticker.remove(tick);
        awake = false;
        return;
      }
      render();
    }

    function wake() {
      if (!awake) {
        awake = true;
        gsap.ticker.add(tick);
      }
    }

    function ambient(c, on) {
      if (c.ambient) c.ambient.kill();
      c.ambient = null;
      if (!on || REDUCED) return;
      const q = (s) => c.el.querySelectorAll(s);
      const tl = gsap.timeline();
      const art = plans[c.i].art;
      if (art === "sun") tl.to(q(".sunArt"), { y: -14, duration: 2.6, ease: "sine.inOut", repeat: -1, yoyo: true });
      if (art === "vase") tl.to(q(".vaseShine"), { x: 110, duration: 1.6, ease: "sine.inOut", repeat: -1, yoyo: true });
      if (art === "bowl") tl.to(q(".steamArt"), { y: -14, opacity: 0.2, duration: 2.1, ease: "sine.inOut", repeat: -1, yoyo: true });
      if (art === "record") tl.to(q(".recordArt"), { rotation: 360, svgOrigin: "160 104", duration: 4.5, ease: "none", repeat: -1 });
      if (art === "waves") q(".waveArt").forEach((w, i) => tl.to(w, { x: -80, duration: 2.8 - i * 0.5, ease: "none", repeat: -1 }, 0));
      c.ambient = tl;
    }

    function showDone() {
      keptEl.textContent = kept.length;
      listEl.replaceChildren();
      (kept.length ? kept : [{ title: "Nothing this time", bg: "#f1efea", ink: "#6f6b62" }]).forEach((c) => {
        const li = document.createElement("li");
        li.textContent = c.title;
        li.style.setProperty("--bg", c.bg);
        li.style.setProperty("--ink-card", c.ink);
        listEl.append(li);
      });
      doneEl.hidden = false;
      if (!REDUCED) {
        gsap.fromTo(doneEl.children, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: "power3.out", stagger: 0.07, delay: 0.15, clearProps: "transform,opacity" });
        gsap.fromTo(listEl.children, { scale: 0.6 }, { scale: 1, duration: 0.5, ease: "back.out(2.4)", stagger: 0.06, delay: 0.35, clearProps: "transform" });
      }
    }

    function settleDeck() {
      cards.forEach((c) => {
        const k = deck.indexOf(c);
        c.el.tabIndex = k === 0 ? 0 : -1;
        if (k === 0) c.el.removeAttribute("aria-hidden");
        else c.el.setAttribute("aria-hidden", "true");
      });
      if (topCard()) ambient(topCard(), true);
      undoBtn.disabled = !thrown.length;
      skipBtn.disabled = keepBtn.disabled = !deck.length;
      countEl.textContent = deck.length ? `${cards.length - deck.length + 1} of ${cards.length}` : "All done";
      if (!deck.length) showDone();
      else doneEl.hidden = true;
    }

    function throwTop(dir, vx, vy, vr) {
      const c = topCard();
      if (!c) return;
      deck.shift();
      c.mode = REDUCED ? "gone" : "fly";
      c.vx = dir * Math.max(Math.abs(vx), 1100);
      c.vy = Math.max(-700, Math.min(700, vy));
      c.vr = vr;
      thrown.push({ c, dir });
      if (dir > 0) kept.push(c);
      ambient(c, false);
      live.textContent = `${dir > 0 ? "Kept" : "Skipped"} ${c.title}`;
      settleDeck();
      render();
      if (!REDUCED) wake();
      else c.el.style.visibility = "hidden";
    }

    function flick(dir) {
      const c = topCard();
      if (!c || c.mode === "drag" || c.mode === "wait" || c.busy) return;
      if (REDUCED) return throwTop(dir, 0, 0, 0);
      c.mode = "drag";
      c.busy = true;
      const s = { x: c.x };
      gsap.to(s, {
        x: dir * THROW * 0.9,
        duration: 0.16,
        ease: "power2.in",
        onUpdate: () => {
          c.x = s.x;
          c.y = -Math.abs(s.x) * 0.12;
          c.r = s.x * TILT;
          wake();
        },
        onComplete: () => {
          c.busy = false;
          throwTop(dir, 1500, -160, dir * 240);
        },
      });
      wake();
    }

    function undo() {
      const last = thrown.pop();
      if (!last) return;
      const { c, dir } = last;
      if (dir > 0) kept = kept.filter((k) => k !== c);
      deck.unshift(c);
      c.el.style.visibility = "";
      c.d = 0;
      c.dv = 0;
      if (REDUCED) {
        c.mode = "rest";
        c.x = c.y = c.r = 0;
      } else {
        if (c.mode === "gone") {
          c.x = dir * (innerWidth / 2 + 220);
          c.y = Math.min(c.y, 260);
          c.r = dir * 28;
        }
        c.mode = "back";
        c.fromDrag = false;
        c.vx = c.vy = c.vr = 0;
      }
      live.textContent = `${c.title} is back`;
      settleDeck();
      wake();
      render();
    }

    function startOver() {
      thrown = [];
      kept = [];
      deck = [...cards];
      doneEl.hidden = true;
      cards.forEach((c, i) => {
        c.el.style.visibility = "";
        c.x = c.y = c.r = c.vx = c.vy = c.vr = c.dv = 0;
        c.d = i;
        c.mode = "rest";
        c.fromDrag = false;
      });
      settleDeck();
      render();
      live.textContent = "Back to the first plan";
      topCard()?.el.focus({ preventScroll: true });
    }

    listen(skipBtn, "click", () => flick(-1));
    listen(keepBtn, "click", () => flick(1));
    listen(undoBtn, "click", undo);
    listen(againBtn, "click", startOver);

    listen(deckEl, "pointerdown", (e) => {
      const c = topCard();
      if (!c || e.button !== 0 || !c.el.contains(e.target) || c.busy || c.mode === "wait") return;
      e.preventDefault();
      c.el.setPointerCapture(e.pointerId);
      const box = c.el.getBoundingClientRect();
      c.grab = e.clientY < box.top + box.height / 2 ? 1 : -1;
      c.mode = "drag";
      c.el.classList.add(styles.held);
      hold = { c, id: e.pointerId, x0: e.clientX - c.x, y0: e.clientY - c.y, samples: [] };
      wake();
    });

    listen(deckEl, "pointermove", (e) => {
      if (!hold || e.pointerId !== hold.id) return;
      const c = hold.c;
      c.x = e.clientX - hold.x0;
      c.y = e.clientY - hold.y0;
      c.r = c.x * TILT * c.grab;
      const now = performance.now();
      hold.samples.push([now, c.x, c.y]);
      while (hold.samples.length > 2 && now - hold.samples[0][0] > 70) hold.samples.shift();
      wake();
    });

    const letGo = (e) => {
      if (!hold || e.pointerId !== hold.id) return;
      const { c, samples } = hold;
      hold = null;
      c.el.classList.remove(styles.held);
      let vx = 0,
        vy = 0;
      if (samples.length > 1) {
        const [t0, x0, y0] = samples[0];
        const [t1, x1, y1] = samples[samples.length - 1];
        const dt = Math.max(16, t1 - t0) / 1000;
        vx = (x1 - x0) / dt;
        vy = (y1 - y0) / dt;
      }
      const far = Math.abs(c.x) > THROW;
      const fast = Math.abs(vx) > FLICK && Math.sign(vx) === Math.sign(c.x) && Math.abs(c.x) > 24;
      if (e.type === "pointerup" && (far || fast)) {
        const dir = Math.sign(c.x) || 1;
        throwTop(dir, vx, vy, dir * (160 + Math.abs(vx) * 0.12) * c.grab);
      } else {
        c.mode = REDUCED ? "rest" : "back";
        c.fromDrag = true;
        c.vx = vx;
        c.vy = vy;
        c.vr = 0;
        if (REDUCED) c.x = c.y = c.r = 0;
        render();
        wake();
      }
    };

    listen(deckEl, "pointerup", letGo);
    listen(deckEl, "pointercancel", letGo);
    listen(deckEl, "contextmenu", (e) => e.preventDefault());

    listen(deckEl, "keydown", (e) => {
      const c = topCard();
      if (!c || e.target !== c.el || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
      e.preventDefault();
      flick(e.key === "ArrowRight" ? 1 : -1);
    });

    deal();
    function deal() {
      cards.forEach((c, i) => {
        c.el.style.visibility = "";
        c.mode = REDUCED ? "rest" : "back";
        c.x = 0;
        c.y = REDUCED ? 0 : 340;
        c.r = REDUCED ? 0 : (i % 2 ? 1 : -1) * 8;
        c.vx = c.vy = c.vr = 0;
        c.d = i;
        if (!REDUCED) {
          gsap.delayedCall(0.15 + (cards.length - 1 - i) * 0.08, () => wake());
        }
      });
    }

    settleDeck();
    render();
    if (!REDUCED) wake();

    return () => {
      cleanups.forEach((fn) => fn());
      gsap.ticker.remove(tick);
      cards.forEach((c) => c.ambient?.kill());
      gsap.killTweensOf("*");
    };
  }, []);

  return (
    <main
      className={styles.stage}
      ref={root}
    >
      <section className={styles.plans}>
        <header className={styles.head}>
          <h2 className={styles.title}>This weekend</h2>
          <p className={styles.count}>1 of 6</p>
        </header>

        <div className={styles.deck}>
          {plans.map((plan, i) => (
            <article
              className={styles.card}
              key={plan.title}
              style={{ "--bg": plan.bg, "--ink-card": plan.ink }}
              tabIndex={i === 0 ? 0 : -1}
              aria-label={`${plan.title}, ${plan.tag}, ${plan.meta}`}
            >
              <Artwork type={plan.art} />
              <div className={styles.body}>
                <span className={styles.tag}>{plan.tag}</span>
                <h3 className={styles.cardTitle}>{plan.title}</h3>
                <p className={styles.meta}>{plan.meta}</p>
              </div>
              <span className={`${styles.stamp} ${styles.keepStamp}`}>Keep</span>
              <span className={`${styles.stamp} ${styles.skipStamp}`}>Skip</span>
            </article>
          ))}

          <div
            className={styles.done}
            hidden
          >
            <p className={styles.doneOver}>You kept</p>
            <p className={styles.doneCount}>0</p>
            <ul
              className={styles.doneList}
              aria-label='Plans kept'
            />
            <button
              className={styles.again}
              type='button'
            >
              Start over
            </button>
          </div>
        </div>

        <div className={styles.actions}>
          <button
            className={`${styles.action} ${styles.skip}`}
            aria-label='Skip'
            type='button'
          >
            <svg viewBox='0 0 24 24'>
              <path d='m6.5 6.5 11 11m0-11-11 11' />
            </svg>
          </button>
          <button
            className={`${styles.action} ${styles.undo}`}
            aria-label='Undo'
            type='button'
            disabled
          >
            <svg viewBox='0 0 24 24'>
              <path d='M9 7.5h5.5a5 5 0 0 1 0 10H8' />
              <path d='m11.5 4.5-3 3 3 3' />
            </svg>
          </button>
          <button
            className={`${styles.action} ${styles.keep}`}
            aria-label='Keep'
            type='button'
          >
            <svg viewBox='0 0 24 24'>
              <path d='m5.5 12.5 4.2 4.2 8.8-9.4' />
            </svg>
          </button>
        </div>

        <p className={styles.hint}>Drag right to keep, left to skip.</p>
        <p
          className={styles.live}
          aria-live='polite'
        />
      </section>
    </main>
  );
}
