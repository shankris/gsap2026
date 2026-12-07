/* src/demos/darkmode-03/Demo.jsx */

"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const LIGHT_TIME = 1.15;
const FEATHER = 32;
const KNOB_TIME = 0.5;

function SettingsPanel({ dark = false, onToggle }) {
  return (
    <section
      className={`${styles.panel} ${dark ? styles.dark : styles.light}`}
      data-theme-panel
    >
      <header className={styles.head}>
        <span className={styles.brand}>
          <svg viewBox='0 0 24 24'>
            <path d='M8 4.5h8M9 4.5v2.2M15 4.5v2.2M7.2 8.2c0-1 .8-1.5 1.8-1.5h6c1 0 1.8.5 1.8 1.5v8.6c0 1.3-1 2.2-2.3 2.2H9.5c-1.3 0-2.3-.9-2.3-2.2Z' />
            <path
              className={styles.flame}
              d='M12 10.2c1.4 1.5 2 2.6 2 3.6a2 2 0 0 1-4 0c0-1 .6-2.1 2-3.6Z'
            />
          </svg>
          Lanternly
        </span>
        <span className={styles.heading}>Settings</span>
      </header>

      <div className={`${styles.card} ${styles.mainCard}`}>
        <div className={`${styles.row} ${styles.themeRow}`}>
          <span className={styles.icon}>
            <svg viewBox='0 0 24 24'>
              <circle
                cx='12'
                cy='12'
                r='7.5'
              />
              <path
                d='M12 4.5a7.5 7.5 0 0 1 0 15Z'
                className={styles.fill}
              />
            </svg>
          </span>
          <span className={styles.rowText}>
            <span className={styles.name}>Appearance</span>
            <span className={styles.value}>
              <span className={styles.roll}>
                <span data-roll-light>Light</span>
                <span data-roll-dark>Dark</span>
              </span>
            </span>
          </span>
          <button
            className={styles.switch}
            type='button'
            aria-label='Toggle dark mode'
            aria-pressed={dark}
            onClick={onToggle}
          >
            <span className={styles.track} />
            <span
              className={styles.knob}
              data-knob
            >
              <span className={styles.glow} />
              <svg
                className={styles.sun}
                data-sun
                viewBox='0 0 24 24'
              >
                <circle
                  cx='12'
                  cy='12'
                  r='4'
                />
                <path d='M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M5.6 18.4l1.6-1.6M16.8 7.2l1.6-1.6' />
              </svg>
              <svg
                className={styles.moon}
                data-moon
                viewBox='0 0 24 24'
              >
                <path d='M18.5 14.6A7 7 0 0 1 9.4 5.5a7 7 0 1 0 9.1 9.1Z' />
              </svg>
            </span>
          </button>
        </div>

        <div className={styles.row}>
          <span className={styles.icon}>
            <svg viewBox='0 0 24 24'>
              <path d='M6 5.5h8.5a3 3 0 0 1 3 3v10H9a3 3 0 0 1-3-3Z' />
              <path d='M9 9.5h5.5M9 12.5h4' />
            </svg>
          </span>
          <span className={styles.rowText}>
            <span className={styles.name}>Reading font</span>
            <span className={styles.value}>Serif, 18 pt</span>
          </span>
          <svg
            className={styles.chev}
            viewBox='0 0 24 24'
          >
            <path d='m10 7 5 5-5 5' />
          </svg>
        </div>

        <div className={styles.row}>
          <span className={styles.icon}>
            <svg viewBox='0 0 24 24'>
              <path d='M12 4.5v3M12 16.5v3M4.5 12h3M16.5 12h3' />
              <circle
                cx='12'
                cy='12'
                r='2.4'
              />
            </svg>
          </span>
          <span className={styles.rowText}>
            <span className={styles.name}>Warm light after sunset</span>
            <span className={styles.value}>From 7:40 PM</span>
          </span>
          <span className={styles.pill}>On</span>
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.row}>
          <span className={styles.icon}>
            <svg viewBox='0 0 24 24'>
              <path d='M7 16.5a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.6 1.4 3.4 3.4 0 0 1-.7 6.6Z' />
            </svg>
          </span>
          <span className={styles.rowText}>
            <span className={styles.name}>Sync library</span>
            <span className={styles.value}>412 books, 3 devices</span>
          </span>
          <svg
            className={styles.chev}
            viewBox='0 0 24 24'
          >
            <path d='m10 7 5 5-5 5' />
          </svg>
        </div>

        <div className={`${styles.row} ${styles.barRow}`}>
          <span className={styles.icon}>
            <svg viewBox='0 0 24 24'>
              <rect
                x='5'
                y='6'
                width='14'
                height='12'
                rx='2.5'
              />
              <path d='M5 10.5h14' />
            </svg>
          </span>
          <span className={styles.rowText}>
            <span className={styles.name}>Storage</span>
            <span className={styles.bar}>
              <i />
            </span>
          </span>
          <span className={styles.num}>2.4 of 5 GB</span>
        </div>
      </div>
    </section>
  );
}

export default function Demo() {
  const [dark, setDark] = useState(false);
  const sceneRef = useRef(null);
  const lightLayerRef = useRef(null);
  const maskRef = useRef({ radius: 0 });
  const tweenRef = useRef(null);

  useEffect(() => {
    const scene = sceneRef.current;
    const lightLayer = lightLayerRef.current;
    if (!scene || !lightLayer) return;

    const panels = scene.querySelectorAll("[data-theme-panel]");
    const scale = parseFloat(getComputedStyle(scene).getPropertyValue("--s")) || 1;
    const knobs = scene.querySelectorAll("[data-knob]");
    const suns = scene.querySelectorAll("[data-sun]");
    const moons = scene.querySelectorAll("[data-moon]");
    const lightLabels = scene.querySelectorAll("[data-roll-light]");
    const darkLabels = scene.querySelectorAll("[data-roll-dark]");

    const bounds = lightLayer.getBoundingClientRect();
    const x = bounds.width / 2;
    const y = bounds.height / 2;
    const radius = Math.max(Math.hypot(x, y), Math.hypot(bounds.width - x, y), Math.hypot(x, bounds.height - y), Math.hypot(bounds.width - x, bounds.height - y)) + FEATHER;

    maskRef.current.radius = radius;

    const setMask = () => {
      lightLayer.style.setProperty("--mask-x", `${maskRef.current.x}px`);
      lightLayer.style.setProperty("--mask-y", `${maskRef.current.y}px`);
      lightLayer.style.setProperty("--mask-r", `${maskRef.current.radius}px`);
    };

    maskRef.current.x = x;
    maskRef.current.y = y;
    setMask();

    gsap.set(knobs, { x: dark ? 23 * scale : 0 });
    gsap.set(suns, { autoAlpha: dark ? 0 : 1, rotation: dark ? -90 : 0 });
    gsap.set(moons, { autoAlpha: dark ? 1 : 0, rotation: dark ? 0 : 90 });
    gsap.set(lightLabels, { yPercent: dark ? -100 : 0 });
    gsap.set(darkLabels, { yPercent: dark ? 0 : 100 });

    return () => tweenRef.current?.kill();
  }, []);

  function toggleTheme(event) {
    const nextDark = !dark;
    const lightLayer = lightLayerRef.current;
    const scene = sceneRef.current;
    if (!lightLayer || !scene) return;

    const buttonRect = event.currentTarget.getBoundingClientRect();
    const layerRect = lightLayer.getBoundingClientRect();
    const x = buttonRect.left + buttonRect.width / 2 - layerRect.left;
    const y = buttonRect.top + buttonRect.height / 2 - layerRect.top;

    const radius = Math.max(Math.hypot(x, y), Math.hypot(layerRect.width - x, y), Math.hypot(x, layerRect.height - y), Math.hypot(layerRect.width - x, layerRect.height - y)) + FEATHER;

    const scale = parseFloat(getComputedStyle(scene).getPropertyValue("--s")) || 1;
    const panels = scene.querySelectorAll("[data-theme-panel]");
    const targetPanel = panels[nextDark ? 0 : 1];
    const knobs = scene.querySelectorAll("[data-knob]");
    const suns = scene.querySelectorAll("[data-sun]");
    const moons = scene.querySelectorAll("[data-moon]");
    const lightLabels = scene.querySelectorAll("[data-roll-light]");
    const darkLabels = scene.querySelectorAll("[data-roll-dark]");

    tweenRef.current?.kill();

    gsap.set(lightLayer, {
      "--mask-x": `${x}px`,
      "--mask-y": `${y}px`,
    });

    const mask = { radius: maskRef.current.radius ?? radius };
    const timeline = gsap.timeline();
    tweenRef.current = timeline;

    timeline.to(
      mask,
      {
        radius: nextDark ? 0 : radius,
        duration: LIGHT_TIME,
        ease: "power2.inOut",
        onUpdate: () => {
          maskRef.current = { ...mask, x, y };
          lightLayer.style.setProperty("--mask-r", `${mask.radius}px`);
        },
      },
      0,
    );

    timeline.to(
      knobs,
      {
        x: nextDark ? 22 * scale : 0,
        duration: KNOB_TIME,
        ease: "back.out(1.5)",
      },
      0,
    );

    timeline.to(
      suns,
      {
        autoAlpha: nextDark ? 0 : 1,
        rotation: nextDark ? -90 : 0,
        duration: KNOB_TIME,
      },
      0,
    );

    timeline.to(
      moons,
      {
        autoAlpha: nextDark ? 1 : 0,
        rotation: nextDark ? 0 : 90,
        duration: KNOB_TIME,
      },
      0,
    );

    timeline.to(
      lightLabels,
      {
        yPercent: nextDark ? -100 : 0,
        duration: 0.45,
        ease: "power2.inOut",
      },
      0,
    );

    timeline.to(
      darkLabels,
      {
        yPercent: nextDark ? 0 : 100,
        duration: 0.45,
        ease: "power2.inOut",
      },
      0,
    );

    gsap.fromTo(targetPanel.querySelectorAll(`.${styles.row}`), { x: nextDark ? -7 : 7 }, { x: 0, duration: 0.55, stagger: 0.055, ease: "power2.out" });

    setDark(nextDark);
  }

  return (
    <main className={styles.stage}>
      <div
        className={styles.scene}
        ref={sceneRef}
      >
        <div className={styles.layer}>
          <SettingsPanel
            dark
            onToggle={toggleTheme}
          />
        </div>
        <div
          className={`${styles.layer} ${styles.lightLayer}`}
          ref={lightLayerRef}
        >
          <SettingsPanel onToggle={toggleTheme} />
        </div>
      </div>
    </main>
  );
}
