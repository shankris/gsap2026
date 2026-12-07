"use client";

// src/demos/cards-13-loading/Demo.jsx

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
    if (!card) return;

    const $ = (selector) => card.querySelectorAll(selector);
    let timeline;

    const measureBones = () => {
      const cardRect = card.getBoundingClientRect();

      $(".bone").forEach((bone) => {
        const rect = bone.getBoundingClientRect();
        bone.style.setProperty("--bone-x", `${rect.left - cardRect.left}px`);
      });
    };

    const reset = () => {
      timeline?.kill();

      gsap.set(card, {
        "--sweep": "-380px",
        clearProps: "opacity",
      });

      gsap.set(".bone", { autoAlpha: 1 });
      gsap.set($(".reveal"), {
        autoAlpha: 0,
        clearProps: "clipPath, y, scale",
      });

      gsap.set($(".hill"), { y: 35 });
      gsap.set(".avatar-inner", { clipPath: "circle(0% at 50% 50%)" });
      gsap.set(".profile-name, .profile-role, .bio-line", {
        clipPath: "inset(0 100% 0 0)",
      });

      $(".stat-value").forEach((el) => {
        el.textContent = "0";
      });

      card.setAttribute("aria-busy", "true");
    };

    const play = () => {
      reset();
      measureBones();

      timeline = gsap.timeline({
        defaults: { ease: "power2.out" },
        onComplete: () => {
          card.setAttribute("aria-busy", "false");
        },
      });

      // One glint moves across all skeleton bones.
      timeline.to(
        card,
        {
          "--sweep": "380px",
          duration: SWEEP,
          ease: "none",
        },
        0.25,
      );

      // Remove the skeleton and reveal the profile from top to bottom.
      timeline.to(
        $(".bone"),
        {
          autoAlpha: 0,
          duration: 0.25,
          stagger: STAGGER,
        },
        LOAD,
      );

      timeline.to(
        ".cover-art",
        {
          autoAlpha: 1,
          duration: WIPE,
        },
        LOAD,
      );

      timeline.to(
        $(".hill"),
        {
          y: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: "back.out(1.2)",
        },
        LOAD + 0.05,
      );

      timeline.to(
        ".avatar-inner",
        {
          clipPath: "circle(75% at 50% 50%)",
          duration: 0.65,
          ease: "power3.out",
        },
        LOAD + 0.12,
      );

      timeline.to(
        ".profile-name, .profile-role, .bio-line",
        {
          autoAlpha: 1,
          clipPath: "inset(0 0% 0 0)",
          duration: WIPE,
          stagger: STAGGER,
        },
        LOAD + 0.2,
      );

      $(".stat-value").forEach((el, i) => {
        const counter = { value: 0 };
        const end = Number(el.dataset.value);

        timeline.to(
          counter,
          {
            value: end,
            duration: 0.8,
            ease: "power2.out",
            onUpdate: () => {
              const value = Math.round(counter.value);
              el.textContent = value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value.toLocaleString("en-US");
            },
          },
          LOAD + 0.45 + i * STAGGER,
        );
      });

      timeline.to(
        ".follow-content",
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.4,
        },
        LOAD + 0.55,
      );
    };

    const observer = new ResizeObserver(measureBones);
    observer.observe(card);

    play();

    const reload = () => play();
    reloadRef.current?.addEventListener("click", reload);

    return () => {
      timeline?.kill();
      observer.disconnect();
      reloadRef.current?.removeEventListener("click", reload);
    };
  }, []);

  return (
    <main className={styles.stage}>
      <div className={styles.profile}>
        <article
          ref={cardRef}
          className={styles.card}
          aria-label='Profile'
          aria-busy='true'
        >
          <div className={styles.cover}>
            <span className='bone' />
            <div className='cover-art reveal'>
              <div className='hill hill-back' />
              <div className='hill hill-front' />
              <div className='sun' />
            </div>
          </div>

          <div className={styles.body}>
            <div className={styles.row}>
              <div className={styles.avatar}>
                <span className='bone' />
                <div className='avatar-inner reveal'>EM</div>
              </div>

              <button
                className={styles.follow}
                type='button'
              >
                <span className='follow-content reveal'>Follow</span>
                <span className='bone' />
              </button>
            </div>

            <h2 className={styles.name}>
              <span className='profile-name reveal'>Elena Marchetti</span>
              <span className='bone' />
            </h2>

            <p className={styles.role}>
              <span className='profile-role reveal'>Illustrator in Bologna</span>
              <span className='bone' />
            </p>

            <div className={styles.bio}>
              <p className='bio-line reveal'>Creating illustrations inspired by</p>
              <p className='bio-line reveal'>everyday moments, nature and the</p>
              <p className='bio-line reveal'>little things in life.</p>
              <span className='bone' />
              <span className='bone' />
              <span className='bone' />
            </div>

            <dl className={styles.stats}>
              <div>
                <dt>Posts</dt>
                <dd
                  className='stat-value'
                  data-value='128'
                >
                  0
                </dd>
                <span className='bone' />
                <span className='bone' />
              </div>
              <div>
                <dt>Followers</dt>
                <dd
                  className='stat-value'
                  data-value='14200'
                >
                  0
                </dd>
                <span className='bone' />
                <span className='bone' />
              </div>
              <div>
                <dt>Following</dt>
                <dd
                  className='stat-value'
                  data-value='311'
                >
                  0
                </dd>
                <span className='bone' />
                <span className='bone' />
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
