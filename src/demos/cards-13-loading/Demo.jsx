/* src/demos/cards-13-loading/Demo.jsx */

"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const LOAD = 1.6;
const SWEEP = 1.15;
const WIPE = 0.55;
const STAGGER = 0.06;

export default function Demo() {
  const cardRef = useRef(null);
  const reloadRef = useRef(null);

  useEffect(() => {
    const card = cardRef.current;
    const reload = reloadRef.current;
    if (!card || !reload) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const hills = [...card.querySelectorAll("[data-hill]")];
    const face = card.querySelector(`.${styles.face}`);
    const icon = reload.querySelector("svg");
    const bones = [...card.querySelectorAll("[data-bone]")].map((el) => {
      const veil = document.createElement("i");
      veil.className = styles.veil;
      veil.setAttribute("aria-hidden", "true");
      el.append(veil);

      if (el.dataset.count) {
        el.style.minWidth = `${el.getBoundingClientRect().width}px`;
      }

      return { el, veil, kind: el.dataset.bone || "text" };
    });

    const short = (value) => (value >= 1000 ? `${(value / 1000).toFixed(1)}k` : String(Math.round(value)));

    const order = () =>
      bones
        .map((bone) => ({
          bone,
          rect: bone.el.getBoundingClientRect(),
        }))
        .sort((a, b) => Math.round(a.rect.top - b.rect.top) || a.rect.left - b.rect.left)
        .map(({ bone }) => bone);

    const measure = () => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--card-width", `${rect.width}px`);

      bones.forEach(({ veil }) => {
        veil.style.setProperty("--bone-x", `${veil.getBoundingClientRect().left - rect.left}px`);
      });
    };

    const glint = { progress: 0 };

    const sweep = gsap.to(glint, {
      progress: 1,
      duration: SWEEP,
      ease: "none",
      repeat: -1,
      repeatDelay: 0.15,
      onUpdate: () => {
        card.style.setProperty("--glint-position", `${((glint.progress * 1.8 - 0.4) * card.offsetWidth).toFixed(1)}px`);
      },
    });

    if (reduced) sweep.pause();

    let busy = true;
    let revealTimer;

    function reveal() {
      const timeline = gsap.timeline({
        onComplete: () => {
          sweep.pause();
          busy = false;
          card.setAttribute("aria-busy", "false");
        },
      });

      card.classList.remove(styles.loading);

      order().forEach(({ el, veil, kind }, i) => {
        const at = reduced ? 0 : i * STAGGER;

        timeline.call(() => el.classList.remove(styles.hidden), null, at);

        if (reduced) {
          timeline.to(veil, { opacity: 0, duration: 0.25 }, 0);
          if (el.dataset.count) {
            el.firstChild.textContent = short(Number(el.dataset.count));
          }
          return;
        }

        if (kind === "avatar") {
          timeline.to(veil, { opacity: 0, scale: 1.12, duration: WIPE * 0.7, ease: "power2.out" }, at);

          timeline.fromTo(
            face,
            { clipPath: "circle(0% at 50% 50%)", scale: 0.82 },
            {
              clipPath: "circle(50% at 50% 50%)",
              scale: 1,
              duration: WIPE * 1.3,
              ease: "power3.out",
            },
            at,
          );
          return;
        }

        timeline.to(
          veil,
          {
            scaleX: 0,
            transformOrigin: "100% 50%",
            duration: kind === "cover" ? WIPE * 1.4 : WIPE,
            ease: "power3.inOut",
          },
          at,
        );

        if (kind === "cover") {
          timeline.fromTo(hills, { y: 34 }, { y: 0, duration: 1, ease: "power3.out", stagger: 0.09 }, at + 0.1);
        } else if (kind === "text") {
          timeline.fromTo(el, { y: 5 }, { y: 0, duration: WIPE, ease: "power3.out" }, at);
        }

        if (el.dataset.count) {
          const counter = { value: 0 };

          timeline.to(
            counter,
            {
              value: Number(el.dataset.count),
              duration: 0.9,
              ease: "power3.out",
              onUpdate: () => {
                el.firstChild.textContent = short(counter.value);
              },
            },
            at,
          );
        }
      });
    }

    function unload() {
      busy = true;
      card.setAttribute("aria-busy", "true");
      card.classList.add(styles.loading);

      if (!reduced) sweep.restart();

      const timeline = gsap.timeline({
        onComplete: () => {
          revealTimer = gsap.delayedCall(LOAD, reveal);
        },
      });

      order().forEach(({ el, veil, kind }, i) => {
        gsap.set(veil, {
          scaleX: 0,
          scaleY: 1,
          opacity: 0,
        });
        timeline.to(
          veil,
          {
            scaleX: 1,
            scale: 1,
            opacity: 1,
            transformOrigin: "0% 50%",
            duration: reduced ? 0.2 : 0.32,
            ease: "power2.out",
          },
          reduced ? 0 : i * 0.025,
        );

        if (kind === "text") {
          timeline.call(() => el.classList.add(styles.hidden));
        }
      });
    }

    const handleReload = () => {
      if (busy) return;

      if (!reduced) {
        gsap.fromTo(
          icon,
          { rotation: 0 },
          {
            rotation: 360,
            duration: 0.7,
            ease: "power3.inOut",
            transformOrigin: "50% 50%",
          },
        );
      }

      unload();
    };

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(card);

    measure();

    bones.forEach(({ el, kind }) => {
      if (el.dataset.count) el.firstChild.textContent = "0";
      if (kind === "text") el.classList.add(styles.hidden);
    });

    if (!reduced) {
      gsap.from(card, {
        y: 16,
        opacity: 0,
        duration: 0.6,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    }

    revealTimer = gsap.delayedCall(LOAD, reveal);
    reload.addEventListener("click", handleReload);

    return () => {
      reload.removeEventListener("click", handleReload);
      resizeObserver.disconnect();
      revealTimer?.kill();
      sweep.kill();
      gsap.killTweensOf([card, icon, ...hills, face, ...bones.map((b) => b.veil)]);
    };
  }, []);

  return (
    <main className={styles.stage}>
      <div className={styles.profile}>
        <article
          ref={cardRef}
          className={`${styles.card} ${styles.loading}`}
          aria-busy='true'
          aria-label='Profile'
        >
          <div
            className={styles.cover}
            data-bone='cover'
          >
            <svg
              className={styles.hills}
              viewBox='0 0 360 132'
              preserveAspectRatio='none'
              aria-hidden='true'
            >
              <rect
                width='360'
                height='132'
                fill='#ffe3cf'
              />
              <path
                data-hill
                d='M0 70 C60 40 110 52 170 66 C230 80 290 44 360 58 V132 H0z'
                fill='#ffc6a6'
              />
              <path
                data-hill
                d='M0 92 C70 70 130 84 190 92 C250 100 300 76 360 86 V132 H0z'
                fill='#f59b7a'
              />
              <path
                data-hill
                d='M0 112 C80 96 150 106 220 112 C280 117 320 102 360 108 V132 H0z'
                fill='#d9715a'
              />
            </svg>
          </div>

          <div className={styles.body}>
            <div className={styles.row}>
              <span
                className={styles.avatar}
                data-bone='avatar'
              >
                <span className={styles.face}>EM</span>
              </span>

              <button
                className={styles.follow}
                type='button'
                data-bone='button'
              >
                <span>Follow</span>
              </button>
            </div>

            <h2 className={styles.name}>
              <span data-bone>Elena Marchetti</span>
            </h2>

            <p className={styles.role}>
              <span data-bone>Illustrator in Bologna</span>
            </p>

            <p className={styles.bio}>
              <span data-bone>Draws maps of places that do not</span>
              <span data-bone>exist yet. Ink, watercolour and far</span>
              <span data-bone>too much tea.</span>
            </p>

            <dl className={styles.stats}>
              <div>
                <dt data-bone>Posts</dt>
                <dd
                  data-bone
                  data-count='128'
                >
                  128
                </dd>
              </div>
              <div>
                <dt data-bone>Followers</dt>
                <dd
                  data-bone
                  data-count='14200'
                >
                  14.2k
                </dd>
              </div>
              <div>
                <dt data-bone>Following</dt>
                <dd
                  data-bone
                  data-count='311'
                >
                  311
                </dd>
              </div>
            </dl>
          </div>
        </article>

        <button
          ref={reloadRef}
          className={styles.reload}
          type='button'
        >
          <svg
            viewBox='0 0 24 24'
            aria-hidden='true'
          >
            <path d='M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4.2h-4.2' />
          </svg>
          <span>Load again</span>
        </button>
      </div>
    </main>
  );
}
