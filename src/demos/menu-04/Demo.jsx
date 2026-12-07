/* src/demos/menu-04/Demo.jsx */

"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import styles from "./Demo.module.css";

const links = ["Work", "Studio", "Journal", "Contact"];
const socials = ["Instagram", "LinkedIn", "Dribbble"];

export default function Demo() {
  const stage = useRef(null);

  useGSAP(
    () => {
      const root = stage.current;
      const button = root.querySelector(`.${styles.button}`);
      const menu = root.querySelector(`.${styles.menu}`);
      const list = root.querySelector(`.${styles.links}`);
      const items = [...root.querySelectorAll(`.${styles.link}`)];
      const words = [...root.querySelectorAll(`.${styles.word}`)];
      const masks = [...root.querySelectorAll(`.${styles.mask}`)];
      const arrows = [...root.querySelectorAll(`.${styles.arrow}`)];
      const foot = root.querySelector(`.${styles.footer}`);
      const openWord = root.querySelector(`.${styles.openWord}`);
      const closeWord = root.querySelector(`.${styles.closeWord}`);
      const lines = [...root.querySelectorAll(`.${styles.line}`)];

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const OPEN = 0.9;
      const CLOSE = 0.65;
      const RISE = 0.9;
      const STAGGER = 0.07;
      const TILT = 6;
      const NUDGE = 16;

      const reveal = { radius: 0 };
      let center = { x: 0, y: 0, far: 0 };
      let isOpen = false;
      let timeline;
      let hovered = null;

      const arrowLength = arrows[0].querySelector("path").getTotalLength();

      gsap.set(
        arrows.map((arrow) => arrow.querySelector("path")),
        {
          strokeDasharray: arrowLength,
          strokeDashoffset: arrowLength,
        },
      );

      gsap.set(closeWord, { yPercent: 100 });
      gsap.set(words, { yPercent: 118, rotation: TILT });
      gsap.set(foot, { opacity: 0, y: 14 });

      function measure() {
        const rect = button.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;

        center = {
          x,
          y,
          far: Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) + 2,
        };
      }

      function draw() {
        menu.style.clipPath = `circle(${reveal.radius}px at ${center.x}px ${center.y}px)`;
      }

      measure();
      draw();

      function animateButton(open) {
        button.classList.toggle(styles.isOpen, open);

        gsap.killTweensOf([...lines, openWord, closeWord]);

        if (reduced) {
          gsap.set(lines[0], { y: open ? 5 : 0, rotation: open ? 45 : 0 });
          gsap.set(lines[1], { y: open ? -5 : 0, rotation: open ? -45 : 0 });
          gsap.set(openWord, { yPercent: open ? -100 : 0 });
          gsap.set(closeWord, { yPercent: open ? 0 : 100 });
          return;
        }

        gsap.to(openWord, {
          yPercent: open ? -100 : 0,
          duration: 0.5,
          ease: "power3.inOut",
        });

        gsap.to(closeWord, {
          yPercent: open ? 0 : 100,
          duration: 0.5,
          ease: "power3.inOut",
        });

        const tl = gsap.timeline();

        if (open) {
          tl.to(lines, {
            y: (i) => (i ? -5 : 5),
            duration: 0.18,
            ease: "power2.in",
          }).to(lines, {
            rotation: (i) => (i ? -45 : 45),
            duration: 0.45,
            ease: "back.out(2.4)",
          });
        } else {
          tl.to(lines, {
            rotation: 0,
            duration: 0.2,
            ease: "power2.in",
          }).to(lines, {
            y: 0,
            duration: 0.45,
            ease: "back.out(2.4)",
          });
        }
      }

      function openMenu() {
        if (isOpen) return;
        isOpen = true;

        if (timeline) timeline.kill();

        measure();
        menu.inert = false;
        menu.classList.add(styles.visible);
        animateButton(true);

        timeline = gsap.timeline({
          onComplete: () => {
            if (isOpen && !reduced) {
              measure();
              reveal.radius = center.far;
              draw();
            }
          },
        });

        if (reduced) {
          timeline.to(menu, { opacity: 1, duration: 0.3 });
          gsap.set(words, { yPercent: 0, rotation: 0 });
          gsap.set(foot, { opacity: 1, y: 0 });
        } else {
          timeline
            .to(reveal, {
              radius: center.far,
              duration: OPEN,
              ease: "power3.inOut",
              onUpdate: draw,
            })
            .fromTo(
              words,
              { yPercent: 118, rotation: TILT, transformOrigin: "0% 100%" },
              {
                yPercent: 0,
                rotation: 0,
                duration: RISE,
                ease: "power4.out",
                stagger: STAGGER,
              },
              OPEN * 0.38,
            )
            .fromTo(foot, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" }, OPEN * 0.7);
        }
      }

      function clearHover() {
        if (!hovered) return;
        hovered = null;
        list.classList.remove(styles.pointing);

        items.forEach((item, i) => {
          item.classList.remove(styles.here);

          gsap.to(masks[i], {
            x: 0,
            duration: 0.45,
            ease: "power3.out",
            overwrite: true,
          });

          gsap.to(arrows[i], {
            x: 0,
            opacity: 0,
            duration: 0.3,
            ease: "power3.out",
            overwrite: true,
          });

          gsap.to(arrows[i].querySelector("path"), {
            strokeDashoffset: arrowLength,
            duration: 0.3,
            ease: "power2.in",
            overwrite: true,
          });
        });
      }

      function closeMenu() {
        if (!isOpen) return;
        isOpen = false;

        if (timeline) timeline.kill();

        measure();
        clearHover();
        animateButton(false);

        const hadFocus = menu.contains(document.activeElement);

        timeline = gsap.timeline({
          onComplete: () => {
            menu.classList.remove(styles.visible);
            menu.inert = true;
          },
        });

        if (reduced) {
          timeline.to(menu, { opacity: 0, duration: 0.25 });
        } else {
          timeline
            .to(words, {
              yPercent: -118,
              rotation: -TILT / 2,
              duration: 0.45,
              ease: "power3.in",
              stagger: { each: 0.04, from: "end" },
            })
            .to(foot, { opacity: 0, y: -8, duration: 0.3, ease: "power2.in" }, 0)
            .to(
              reveal,
              {
                radius: 0,
                duration: CLOSE,
                ease: "power3.inOut",
                onUpdate: draw,
              },
              0.18,
            );
        }

        if (hadFocus) button.focus({ preventScroll: true });
      }

      function point(item) {
        if (hovered === item) return;
        hovered = item;
        list.classList.add(styles.pointing);

        items.forEach((link, i) => {
          const active = link === item;
          link.classList.toggle(styles.here, active);

          if (reduced) {
            gsap.set(arrows[i], { opacity: active ? 1 : 0 });
            return;
          }

          gsap.to(masks[i], {
            x: active ? NUDGE : 0,
            duration: 0.55,
            ease: "power3.out",
            overwrite: true,
          });

          gsap.to(arrows[i], {
            x: active ? NUDGE : 0,
            opacity: active ? 1 : 0,
            duration: 0.55,
            ease: "power3.out",
            overwrite: true,
          });

          gsap.to(arrows[i].querySelector("path"), {
            strokeDashoffset: active ? 0 : arrowLength,
            duration: active ? 0.6 : 0.3,
            ease: "power2.out",
            overwrite: true,
          });
        });
      }

      button.addEventListener("click", () => (isOpen ? closeMenu() : openMenu()));

      items.forEach((item) => {
        item.addEventListener("pointerenter", (e) => {
          if (e.pointerType === "mouse") point(item);
        });
        item.addEventListener("focus", () => point(item));
        item.addEventListener("click", (e) => {
          e.preventDefault();
          closeMenu();
        });
      });

      list.addEventListener("pointerleave", clearHover);
      menu.addEventListener("focusout", (e) => {
        if (!list.contains(e.relatedTarget)) clearHover();
      });

      const onKeyDown = (e) => {
        if (e.key === "Escape") closeMenu();
      };

      const onResize = () => {
        measure();
        if (isOpen && !(timeline && timeline.isActive())) {
          reveal.radius = center.far;
        }
        draw();
      };

      window.addEventListener("keydown", onKeyDown);
      window.addEventListener("resize", onResize);

      if (!reduced) {
        gsap.from(button, {
          autoAlpha: 0,
          scale: 0.6,
          duration: 0.8,
          ease: "back.out(2)",
          delay: 0.15,
          clearProps: "transform",
        });
      }

      return () => {
        window.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("resize", onResize);
      };
    },
    { scope: stage },
  );

  return (
    <main
      className={styles.stage}
      ref={stage}
    >
      <button
        className={styles.button}
        type='button'
        aria-expanded='false'
      >
        <span className={styles.words}>
          <span className={styles.openWord}>Menu</span>
          <span className={styles.closeWord}>Close</span>
        </span>
        <span className={styles.icon}>
          <i className={styles.line} />
          <i className={styles.line} />
        </span>
      </button>

      <nav
        className={styles.menu}
        aria-label='Main'
        inert
      >
        <ul className={styles.links}>
          {links.map((link) => (
            <li key={link}>
              <a
                href='#'
                className={styles.link}
              >
                <span className={styles.mask}>
                  <span className={styles.word}>{link}</span>
                </span>
                <svg
                  className={styles.arrow}
                  viewBox='0 0 40 24'
                  aria-hidden='true'
                >
                  <path d='M2 12h34M26 3l10 9-10 9' />
                </svg>
              </a>
            </li>
          ))}
        </ul>

        <footer className={styles.footer}>
          {socials.map((social) => (
            <a
              href='#'
              key={social}
              onClick={(e) => e.preventDefault()}
            >
              {social}
            </a>
          ))}
        </footer>
      </nav>
    </main>
  );
}
