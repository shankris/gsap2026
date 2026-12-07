"use client";

// src/demos/nav-08/Demo.jsx

import { useEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const MORPH = 0.5;
const SLIDE = 36;
const LIFT = 10;
const GRACE = 0.2;

function Icon({ children, className = "" }) {
  return (
    <svg
      className={className}
      viewBox='0 0 24 24'
      aria-hidden='true'
    >
      {children}
    </svg>
  );
}

export default function Demo() {
  const root = useRef(null);

  useEffect(() => {
    const nav = root.current.querySelector("[data-nav]");
    const panel = nav.querySelector("[data-panel]");
    const arrow = nav.querySelector("[data-arrow]");
    const triggers = [...nav.querySelectorAll("[data-trigger]")];
    const sections = triggers.map((t) => nav.querySelector(`#${t.getAttribute("aria-controls")}`));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups = [];
    const listen = (el, event, fn) => {
      el.addEventListener(event, fn);
      cleanups.push(() => el.removeEventListener(event, fn));
    };

    let active = -1,
      boxes = [],
      closing = null,
      lastPointer = "";
    gsap.set(arrow, { rotation: 45 });

    function clip() {
      const px = gsap.getProperty(panel, "x");
      const pw = panel.offsetWidth,
        ph = panel.offsetHeight;

      sections.forEach((list, i) => {
        if (!boxes[i] || gsap.getProperty(list, "autoAlpha") === 0) return;
        const sx = gsap.getProperty(list, "x");
        const left = Math.max(0, px - sx);
        const right = Math.max(0, sx + boxes[i].w - (px + pw));
        const bottom = Math.max(0, boxes[i].h - ph);
        list.style.clipPath = `inset(0px ${right.toFixed(1)}px ${bottom.toFixed(1)}px ${left.toFixed(1)}px round 18px)`;
      });
    }

    function place(i) {
      const n = nav.getBoundingClientRect();
      const t = triggers[i].getBoundingClientRect();
      const w = sections[i].offsetWidth,
        h = sections[i].offsetHeight;
      const centre = t.left + t.width / 2 - n.left;
      const min = 16 - n.left,
        max = innerWidth - 16 - n.left - w;
      const x = Math.min(Math.max(centre - w / 2, min), Math.max(min, max));
      const ax = Math.min(Math.max(centre, x + 26), x + w - 26) - 7;
      return { x, w, h, ax };
    }

    function show(i) {
      if (i === active) return;
      const before = active;
      active = i;
      nav.classList.add("is-open");
      triggers.forEach((t, k) => t.setAttribute("aria-expanded", String(k === i)));

      const box = place(i),
        list = sections[i];
      boxes[i] = box;
      gsap.killTweensOf([panel, arrow, ...sections]);

      if (before < 0 || reduced) {
        if (before >= 0) gsap.set(sections[before], { autoAlpha: 0 });
        gsap.set(panel, { x: box.x, width: box.w, height: box.h });
        gsap.set(arrow, { x: box.ax });
        gsap.set(list, { x: box.x, clipPath: "none" });

        if (reduced) {
          gsap.to([panel, arrow, list], { autoAlpha: 1, y: 0, scale: 1, duration: 0.2 });
          return;
        }

        gsap.fromTo(
          [panel, arrow, list],
          { autoAlpha: 0, y: -LIFT },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.4,
            ease: "power3.out",
          },
        );
        gsap.fromTo(
          panel,
          { scale: 0.97 },
          {
            scale: 1,
            duration: 0.45,
            ease: "power3.out",
            transformOrigin: `${box.ax - box.x + 7}px 0px`,
          },
        );
        return;
      }

      const dir = i > before ? 1 : -1;
      gsap.to(panel, {
        x: box.x,
        width: box.w,
        height: box.h,
        autoAlpha: 1,
        y: 0,
        scale: 1,
        duration: MORPH,
        ease: "expo.out",
        onUpdate: clip,
      });
      gsap.to(arrow, { x: box.ax, autoAlpha: 1, y: 0, duration: MORPH, ease: "expo.out" });
      gsap.to(sections[before], {
        x: boxes[before].x - dir * SLIDE,
        autoAlpha: 0,
        duration: 0.18,
        ease: "power1.out",
        overwrite: true,
        onUpdate: clip,
      });
      gsap.fromTo(
        list,
        { x: box.x + dir * SLIDE, autoAlpha: 0, y: 0 },
        {
          x: box.x,
          autoAlpha: 1,
          duration: 0.45,
          ease: "power3.out",
          delay: 0.06,
          onUpdate: clip,
        },
      );
    }

    function hide() {
      if (active < 0) return;
      const list = sections[active];
      active = -1;
      nav.classList.remove("is-open");
      triggers.forEach((t) => t.setAttribute("aria-expanded", "false"));
      gsap.killTweensOf([panel, arrow, list]);
      gsap.to([panel, arrow, list], {
        autoAlpha: 0,
        y: reduced ? 0 : -LIFT * 0.6,
        duration: reduced ? 0.15 : 0.22,
        ease: "power2.in",
      });
    }

    const keep = () => {
      closing?.kill();
      closing = null;
    };

    triggers.forEach((t, i) => {
      listen(t, "pointerenter", (e) => {
        if (e.pointerType !== "mouse") return;
        keep();
        show(i);
      });
      listen(t, "pointerdown", (e) => {
        lastPointer = e.pointerType;
      });
      listen(t, "click", () => {
        const mouse = lastPointer === "mouse";
        lastPointer = "";
        keep();
        if (mouse || active !== i) show(i);
        else hide();
      });
      listen(t, "keydown", (e) => {
        if (e.key !== "ArrowDown") return;
        e.preventDefault();
        show(i);
        sections[i].querySelector("a")?.focus();
      });
    });

    listen(nav, "pointerenter", (e) => {
      if (e.pointerType === "mouse") keep();
    });
    listen(nav, "pointerleave", (e) => {
      if (e.pointerType !== "mouse" || active < 0) return;
      keep();
      closing = gsap.delayedCall(GRACE, hide);
    });
    listen(document, "pointerdown", (e) => {
      if (active >= 0 && !nav.contains(e.target)) hide();
    });
    listen(nav, "focusout", (e) => {
      if (active >= 0 && e.relatedTarget && !nav.contains(e.relatedTarget)) hide();
    });
    listen(window, "keydown", (e) => {
      if (e.key !== "Escape" || active < 0) return;
      const trigger = triggers[active];
      hide();
      trigger.focus();
    });
    listen(window, "resize", () => {
      if (active < 0) return;
      const box = place(active);
      boxes[active] = box;
      gsap.set(panel, { x: box.x, width: box.w, height: box.h });
      gsap.set(arrow, { x: box.ax });
      gsap.set(sections[active], { x: box.x, clipPath: "none" });
    });

    nav.querySelectorAll('a[href="#"]').forEach((link) => {
      listen(link, "click", (e) => {
        e.preventDefault();
        hide();
      });
    });

    return () => {
      keep();
      cleanups.forEach((fn) => fn());
      gsap.killTweensOf([panel, arrow, ...sections, ...triggers]);
    };
  }, []);

  return (
    <main
      ref={root}
      className={styles.stage}
    >
      <div className='zone'>
        <nav
          className='nav'
          aria-label='Main'
          data-nav
        >
          <ul className='nav__list'>
            <li>
              <button
                className='nav__trigger'
                type='button'
                aria-expanded='false'
                aria-controls='drop-products'
                data-trigger
              >
                Products{" "}
                <Icon className='nav__caret'>
                  <path d='M3.5 5.5 7 9l3.5-3.5' />
                </Icon>
              </button>
              <div
                className='drop drop--products'
                id='drop-products'
              >
                <ul className='drop__list'>
                  <li>
                    <a
                      className='drop__link'
                      href='#'
                    >
                      <span className='drop__icon drop__icon--purple'>
                        <Icon>
                          <path d='M5 19V11M12 19V5M19 19v-5' />
                        </Icon>
                      </span>
                      <span className='drop__text'>
                        <b>Analytics</b>
                        <small>See what happens on your site</small>
                      </span>
                    </a>
                  </li>
                  <li>
                    <a
                      className='drop__link'
                      href='#'
                    >
                      <span className='drop__icon drop__icon--green'>
                        <Icon>
                          <path d='M17 3l3 3-3 3M20 6H9a5 5 0 0 0-5 5M7 21l-3-3 3-3M4 18h11a5 5 0 0 0 5-5' />
                        </Icon>
                      </span>
                      <span className='drop__text'>
                        <b>Automations</b>
                        <small>Let the routine run by itself</small>
                      </span>
                    </a>
                  </li>
                  <li>
                    <a
                      className='drop__link'
                      href='#'
                    >
                      <span className='drop__icon drop__icon--orange'>
                        <Icon>
                          <path d='M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5' />
                        </Icon>
                      </span>
                      <span className='drop__text'>
                        <b>Reports</b>
                        <small>Numbers your team can read</small>
                      </span>
                    </a>
                  </li>
                </ul>
              </div>
            </li>

            <li>
              <button
                className='nav__trigger'
                type='button'
                aria-expanded='false'
                aria-controls='drop-solutions'
                data-trigger
              >
                Solutions{" "}
                <Icon className='nav__caret'>
                  <path d='M3.5 5.5 7 9l3.5-3.5' />
                </Icon>
              </button>
              <div
                className='drop drop--solutions'
                id='drop-solutions'
              >
                <div className='drop__column'>
                  <p className='drop__heading'>By size</p>
                  <a
                    className='drop__plain'
                    href='#'
                  >
                    Startups
                  </a>
                  <a
                    className='drop__plain'
                    href='#'
                  >
                    Agencies
                  </a>
                  <a
                    className='drop__plain'
                    href='#'
                  >
                    Enterprise
                  </a>
                </div>
                <div className='drop__column'>
                  <p className='drop__heading'>By field</p>
                  <a
                    className='drop__plain'
                    href='#'
                  >
                    Retail
                  </a>
                  <a
                    className='drop__plain'
                    href='#'
                  >
                    Education
                  </a>
                  <a
                    className='drop__plain'
                    href='#'
                  >
                    Nonprofits
                  </a>
                </div>
              </div>
            </li>

            <li>
              <button
                className='nav__trigger'
                type='button'
                aria-expanded='false'
                aria-controls='drop-developers'
                data-trigger
              >
                Developers{" "}
                <Icon className='nav__caret'>
                  <path d='M3.5 5.5 7 9l3.5-3.5' />
                </Icon>
              </button>
              <div
                className='drop drop--developers'
                id='drop-developers'
              >
                <a
                  className='drop__card'
                  href='#'
                >
                  <Icon className='drop__glyph'>
                    <path d='M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14' />
                  </Icon>
                  <b>Read the docs</b>
                  <small>Everything you need to build with us, from the first call to the last.</small>
                </a>
                <ul className='drop__list drop__list--small'>
                  {[
                    ["API reference", "M4 6h16M4 12h16M4 18h10"],
                    ["Guides", "M5 4h10l4 4v12H5zM9 12h6M9 16h4"],
                    ["Changelog", "M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"],
                    ["Status", "M3 12h4l3-7 4 14 3-7h4"],
                  ].map(([label, path]) => (
                    <li key={label}>
                      <a
                        className='drop__link drop__link--small'
                        href='#'
                      >
                        <span className='drop__mini'>
                          <Icon>
                            <path d={path} />
                          </Icon>
                        </span>
                        <b>{label}</b>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </li>

            <li>
              <a
                className='nav__trigger nav__trigger--link'
                href='#'
              >
                Pricing
              </a>
            </li>
          </ul>
          <span
            className='panel'
            data-panel
            aria-hidden='true'
          />
          <span
            className='arrow'
            data-arrow
            aria-hidden='true'
          />
        </nav>
      </div>
    </main>
  );
}
