"use client";

// src/demos/flyout-02/Demo.jsx

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const workspaces = [
  { name: "Fernway Studio", letters: "FS", hue: 0, plan: "Pro", members: "12 members" },
  { name: "Quillmark", letters: "Q", hue: 1, plan: "Pro", members: "28 members" },
  { name: "Orbit Labs", letters: "OL", hue: 2, plan: "Free", members: "3 members" },
  { name: "Personal", letters: "IM", hue: 3, plan: "Free", members: "Only you" },
];

export default function Demo() {
  const [current, setCurrent] = useState(0);
  const [active, setActive] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [switching, setSwitching] = useState(false);

  const rootRef = useRef(null);
  const panelRef = useRef(null);
  const listRef = useRef(null);
  const highlightRef = useRef(null);
  const tileRef = useRef(null);
  const switchTimer = useRef(null);

  const workspace = workspaces[current];

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    if (isOpen) {
      gsap.set(panel, { autoAlpha: 1, y: 0, scale: 1 });
      gsap.fromTo(panel, { y: -9, scale: 0.97 }, { y: 0, scale: 1, duration: 0.34, ease: "back.out(1.25)" });

      gsap.set(highlightRef.current, { y: active * 50, autoAlpha: 1 });
      gsap.fromTo(listRef.current.querySelectorAll("[data-option]"), { y: 7, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.22, stagger: 0.025, ease: "power2.out" });
    } else {
      gsap.to(panel, {
        y: -7,
        scale: 0.98,
        autoAlpha: 0,
        duration: 0.18,
        ease: "power2.in",
      });
    }
  }, [isOpen]);

  useEffect(() => {
    const closeOutside = (event) => {
      if (!rootRef.current?.contains(event.target)) setIsOpen(false);
    };

    document.addEventListener("pointerdown", closeOutside);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      clearTimeout(switchTimer.current);
    };
  }, []);

  const moveHighlight = (index) => {
    setActive(index);
    gsap.to(highlightRef.current, {
      y: index * 50,
      duration: 0.26,
      ease: "power3.out",
    });
  };

  const selectWorkspace = (index) => {
    setIsOpen(false);
    if (index === current) return;

    setSwitching(true);
    gsap.to(tileRef.current, {
      rotateY: 90,
      duration: 0.18,
      ease: "power2.in",
      onComplete: () => {
        setCurrent(index);
        gsap.fromTo(tileRef.current, { rotateY: -90 }, { rotateY: 0, duration: 0.28, ease: "back.out(1.4)" });
      },
    });

    clearTimeout(switchTimer.current);
    switchTimer.current = setTimeout(() => setSwitching(false), 550);
  };

  const handleKeyDown = (event) => {
    let next = active;

    if (event.key === "ArrowDown") next = (active + 1) % workspaces.length;
    else if (event.key === "ArrowUp") next = (active - 1 + workspaces.length) % workspaces.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = workspaces.length - 1;
    else if (event.key === "Enter") {
      event.preventDefault();
      selectWorkspace(active);
      return;
    } else if (event.key === "Escape") {
      setIsOpen(false);
      return;
    } else return;

    event.preventDefault();
    moveHighlight(next);
  };

  return (
    <main className={styles.stage}>
      <div
        className={styles.switcher}
        ref={rootRef}
      >
        <button
          className={styles.trigger}
          type='button'
          aria-expanded={isOpen}
          aria-haspopup='listbox'
          onClick={() => {
            setActive(current);
            setIsOpen((open) => !open);
          }}
        >
          <span
            ref={tileRef}
            className={`${styles.tile} ${styles[`hue${workspace.hue}`]}`}
          >
            {workspace.letters}
          </span>

          <span className={styles.triggerText}>
            <strong>{workspace.name}</strong>
            <small>{workspace.plan} plan</small>
          </span>

          {switching ? (
            <svg
              className={`${styles.chevron} ${styles.spinner}`}
              viewBox='0 0 16 16'
            >
              <circle
                cx='8'
                cy='8'
                r='5.5'
              />
            </svg>
          ) : (
            <svg
              className={styles.chevron}
              viewBox='0 0 16 16'
            >
              <path d='M5 6.2 8 3.4l3 2.8M5 9.8 8 12.6l3-2.8' />
            </svg>
          )}
        </button>

        <section
          ref={panelRef}
          className={styles.panel}
          aria-hidden={!isOpen}
        >
          <header className={styles.panelHead}>
            <strong>Workspaces</strong>
            <span>ines@fernway.studio</span>
          </header>

          <div
            ref={listRef}
            className={styles.list}
            role='listbox'
            aria-label='Choose a workspace'
            tabIndex={0}
            onKeyDown={handleKeyDown}
          >
            <div
              ref={highlightRef}
              className={styles.highlight}
            />

            {workspaces.map((item, index) => (
              <button
                key={item.name}
                type='button'
                data-option
                role='option'
                aria-selected={current === index}
                className={styles.option}
                onMouseEnter={() => moveHighlight(index)}
                onClick={() => selectWorkspace(index)}
              >
                <span className={`${styles.tile} ${styles[`hue${item.hue}`]}`}>{item.letters}</span>

                <span className={styles.optionText}>
                  <strong>{item.name}</strong>
                  <small>
                    <span className={`${styles.badge} ${item.plan === "Pro" ? styles.pro : ""}`}>{item.plan}</span>
                    {item.members}
                  </small>
                </span>

                {current === index && (
                  <svg
                    className={styles.check}
                    viewBox='0 0 16 16'
                  >
                    <path d='M3.6 8.4 6.6 11.2 12.4 4.9' />
                  </svg>
                )}
              </button>
            ))}

            <button
              type='button'
              className={`${styles.option} ${styles.create}`}
              onClick={() => {
                gsap.fromTo(`.${styles.plus}`, { rotate: 0 }, { rotate: 90, duration: 0.25, yoyo: true, repeat: 1 });
                setIsOpen(false);
              }}
            >
              <span className={styles.plus}>
                <svg viewBox='0 0 16 16'>
                  <path d='M8 3.5v9M3.5 8h9' />
                </svg>
              </span>
              <span className={styles.optionText}>
                <strong>Create workspace</strong>
              </span>
              <span className={styles.keys}>
                <kbd>Ctrl</kbd>
                <kbd>N</kbd>
              </span>
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
