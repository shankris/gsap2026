"use client";

// src/demos/dropdown-06/Demo.jsx

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import styles from "./Demo.module.css";

const VISIBILITY = [
  {
    value: "private",
    label: "Only me",
    hint: "default",
  },
  {
    value: "team",
    label: "Anyone at Acme",
  },
  {
    value: "link",
    label: "Anyone with the link",
  },
  {
    value: "public",
    label: "Public on the web",
    disabled: true,
  },
];

const ROW_HEIGHT = 36;

const EASE = [0.23, 1, 0.32, 1];

const SPRING = {
  type: "spring",
  stiffness: 620,
  damping: 38,
  mass: 0.6,
};

const NONE = { duration: 0 };

function Dropdown({ items, value, onChange, label }) {
  const reduced = useReducedMotion();
  const uid = useId();

  const listId = `${uid}-list`;

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const listRef = useRef(null);
  const itemRefs = useRef([]);

  const buffer = useRef("");
  const bufferTimer = useRef(null);
  const viaKey = useRef(false);

  const selectedIndex = items.findIndex((item) => item.value === value);

  const selectedItem = selectedIndex >= 0 ? items[selectedIndex] : null;

  const itemId = useCallback((index) => `${uid}-option-${index}`, [uid]);

  const step = useCallback(
    (from, direction) => {
      const count = items.length;

      if (!count) return -1;

      let index = from;

      for (let i = 0; i < count; i++) {
        index = (index + direction + count) % count;

        if (!items[index].disabled) return index;
      }

      return from;
    },
    [items],
  );

  const edge = useCallback((direction) => step(direction === 1 ? -1 : items.length, direction), [step, items.length]);

  const close = useCallback((restoreFocus = true) => {
    buffer.current = "";
    setOpen(false);
    setActiveIndex(-1);

    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  const openMenu = useCallback(
    (index) => {
      const usable = selectedIndex >= 0 && !items[selectedIndex].disabled;

      viaKey.current = true;

      setActiveIndex(index ?? (usable ? selectedIndex : edge(1)));

      setOpen(true);
    },
    [items, selectedIndex, edge],
  );

  const select = useCallback(
    (index) => {
      const item = items[index];

      if (!item || item.disabled) return;

      onChange(item.value);
      close();
    },
    [items, onChange, close],
  );

  const typeahead = useCallback(
    (char) => {
      if (bufferTimer.current) {
        clearTimeout(bufferTimer.current);
      }

      buffer.current += char.toLowerCase();

      bufferTimer.current = setTimeout(() => {
        buffer.current = "";
      }, 600);

      const query = buffer.current;
      const start = activeIndex < 0 ? 0 : activeIndex + 1;

      for (let i = 0; i < items.length; i++) {
        const index = (start + i) % items.length;
        const item = items[index];

        if (!item.disabled && item.label.toLowerCase().startsWith(query)) {
          viaKey.current = true;
          setActiveIndex(index);
          return;
        }
      }
    },
    [items, activeIndex],
  );

  useEffect(() => {
    if (open) listRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) {
        close(false);
      }
    };

    const handleBlur = () => close(false);

    document.addEventListener("pointerdown", handlePointerDown, true);

    window.addEventListener("blur", handleBlur);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);

      window.removeEventListener("blur", handleBlur);
    };
  }, [open, close]);

  useEffect(() => {
    if (!open || activeIndex < 0 || !viaKey.current) {
      return;
    }

    viaKey.current = false;

    itemRefs.current[activeIndex]?.scrollIntoView({
      block: "nearest",
    });
  }, [open, activeIndex]);

  useEffect(() => {
    return () => {
      if (bufferTimer.current) {
        clearTimeout(bufferTimer.current);
      }
    };
  }, []);

  const handleTriggerKeyDown = (event) => {
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openMenu();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      openMenu(edge(-1));
    }
  };

  const handleListKeyDown = (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();

      const direction = event.key === "ArrowDown" ? 1 : -1;

      viaKey.current = true;

      setActiveIndex((index) => step(index, direction));
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      viaKey.current = true;

      setActiveIndex(edge(event.key === "Home" ? 1 : -1));
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      select(activeIndex);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "Tab") {
      event.preventDefault();
      close();
    } else if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      typeahead(event.key);
    }
  };

  const cellTransition = reduced
    ? NONE
    : {
        type: "spring",
        stiffness: 520,
        damping: 34,
        mass: 0.45,
      };

  return (
    <div
      ref={rootRef}
      className={styles.dropdown}
    >
      <button
        ref={triggerRef}
        type='button'
        className={`${styles.trigger} ${open ? styles.triggerOpen : ""}`}
        aria-haspopup='listbox'
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={handleTriggerKeyDown}
      >
        <span className={styles.triggerLabel}>{label}</span>

        <motion.svg
          aria-hidden='true'
          viewBox='0 0 12 12'
          className={styles.chevron}
          initial={false}
          animate={{ rotate: open ? 180 : 0 }}
          transition={
            reduced
              ? NONE
              : {
                  type: "spring",
                  stiffness: 700,
                  damping: 46,
                }
          }
        >
          <path
            d='M3 4.75 6 7.75 9 4.75'
            fill='none'
            stroke='currentColor'
            strokeWidth='1.4'
            strokeLinecap='round'
            strokeLinejoin='round'
          />
        </motion.svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className={styles.menu}
            initial={
              reduced
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    scale: 0.94,
                    y: -8,
                  }
            }
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              scale: 0.97,
              y: -6,
              transition: reduced
                ? NONE
                : {
                    duration: 0.12,
                    ease: [0.4, 0, 1, 1],
                  },
            }}
            transition={
              reduced
                ? NONE
                : {
                    ...SPRING,
                    opacity: {
                      duration: 0.12,
                      ease: EASE,
                    },
                  }
            }
            style={{ transformOrigin: "top left" }}
          >
            <ul
              ref={listRef}
              id={listId}
              role='listbox'
              aria-label={label}
              tabIndex={-1}
              aria-activedescendant={activeIndex >= 0 ? itemId(activeIndex) : undefined}
              className={styles.menuList}
              onKeyDown={handleListKeyDown}
            >
              <motion.span
                aria-hidden='true'
                className={styles.activeBackground}
                initial={false}
                animate={{
                  y: activeIndex < 0 ? 0 : activeIndex * ROW_HEIGHT,
                  opacity: activeIndex < 0 ? 0 : 1,
                }}
                transition={
                  reduced
                    ? NONE
                    : {
                        type: "spring",
                        stiffness: 700,
                        damping: 46,
                      }
                }
              />

              {items.map((item, index) => {
                const picked = index === selectedIndex;
                const active = index === activeIndex && !item.disabled;

                return (
                  <li
                    key={item.value}
                    id={itemId(index)}
                    ref={(element) => {
                      itemRefs.current[index] = element;
                    }}
                    role='option'
                    aria-selected={picked}
                    aria-disabled={item.disabled || undefined}
                    className={`
                      ${styles.menuItem}
                      ${item.disabled ? styles.disabled : ""}
                      ${active ? styles.active : ""}
                    `}
                    onPointerMove={() => {
                      if (item.disabled) return;

                      viaKey.current = false;
                      setActiveIndex(index);
                    }}
                    onClick={() => select(index)}
                  >
                    <span className={styles.itemContent}>
                      <span className={styles.itemLabel}>{item.label}</span>

                      {item.hint && <span className={styles.itemHint}>{item.hint}</span>}
                    </span>

                    <motion.span
                      aria-hidden='true'
                      className={styles.check}
                      initial={false}
                      animate={{
                        opacity: picked ? 1 : 0,
                        scale: picked ? 1 : 0.7,
                      }}
                      transition={cellTransition}
                    >
                      <svg viewBox='0 0 14 14'>
                        <path
                          d='M3 7.4 5.8 10.2 11 4.4'
                          fill='none'
                          stroke='currentColor'
                          strokeWidth='1.5'
                          strokeLinecap='round'
                          strokeLinejoin='round'
                        />
                      </svg>
                    </motion.span>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Dropdown06() {
  const [visibility, setVisibility] = useState("private");

  return (
    <main className={styles.demo}>
      <div className={styles.shareCard}>
        <div className={styles.cardHeading}>
          <h2>Share settings</h2>
          <p>Manage who can access this document.</p>
        </div>

        <div className={styles.divider} />

        <div className={styles.shareRow}>
          <div className={styles.shareDescription}>
            <span>Who can see this</span>
            <p>Control who has access to this document.</p>
          </div>

          <Dropdown
            label='Document visibility'
            items={VISIBILITY}
            value={visibility}
            onChange={setVisibility}
          />
        </div>
      </div>
    </main>
  );
}
