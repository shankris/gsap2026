"use client";

// src/demos/pagination-02/components/Pagination.jsx

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import styles from "./Pagination.module.css";

const CELL = {
  type: "spring",
  stiffness: 520,
  damping: 34,
  mass: 0.45,
};

const ROLL = {
  duration: 0.18,
  ease: [0.23, 1, 0.32, 1],
};

const STILL = { duration: 0 };

const GAP = 4;

const slotFor = (digits) => Math.max(32, 18 + digits * 8);

const range = (from, to) => Array.from({ length: Math.max(0, to - from + 1) }, (_, index) => from + index);

export function paginate(page, count, siblings = 1, boundaries = 1) {
  const total = 2 * boundaries + 2 * siblings + 3;

  if (count <= total) {
    return range(1, count);
  }

  const nearStart = page < boundaries + siblings + 2;
  const nearEnd = page > count - boundaries - siblings - 1;

  if (nearStart) {
    return [...range(1, 2 * siblings + boundaries + 2), "gap-r", ...range(count - boundaries + 1, count)];
  }

  if (nearEnd) {
    return [...range(1, boundaries), "gap-l", ...range(count - 2 * siblings - boundaries - 1, count)];
  }

  return [...range(1, boundaries), "gap-l", ...range(page - siblings, page + siblings), "gap-r", ...range(count - boundaries + 1, count)];
}

export function usePagination({ count, page, defaultPage = 1, siblings = 1, boundaries = 1, onPageChange }) {
  const safeCount = Math.max(1, Math.floor(Number(count) || 1));

  const clampTo = useCallback(
    (value) => {
      const number = Number(value) || 1;
      return Math.min(Math.max(1, Math.floor(number)), safeCount);
    },
    [safeCount],
  );

  const [internal, setInternal] = useState(() => clampTo(defaultPage));

  const controlled = page !== undefined;
  const current = clampTo(controlled ? page : internal);

  const emit = useRef(onPageChange);
  emit.current = onPageChange;

  const previous = useRef(current);
  const direction = current >= previous.current ? 1 : -1;

  useEffect(() => {
    previous.current = current;
  }, [current]);

  const goTo = useCallback(
    (value) => {
      const next = clampTo(value);

      if (next === current) return;

      if (!controlled) {
        setInternal(next);
      }

      emit.current?.(next);
    },
    [clampTo, controlled, current],
  );

  const safeSiblings = Math.max(0, Math.floor(siblings));
  const safeBoundaries = Math.max(0, Math.floor(boundaries));

  const items = paginate(current, safeCount, safeSiblings, safeBoundaries);

  return {
    page: current,
    count: safeCount,
    items,
    direction,
    thumbIndex: items.indexOf(current),
    canPrev: current > 1,
    canNext: current < safeCount,
    goTo,
    prev: () => goTo(current - 1),
    next: () => goTo(current + 1),
  };
}

function Chevron({ flip = false }) {
  return (
    <svg
      viewBox='0 0 12 12'
      width='12'
      height='12'
      aria-hidden='true'
      focusable='false'
      className={flip ? styles.flipped : undefined}
    >
      <path
        d='M4.75 2.75 8 6l-3.25 3.25'
        fill='none'
        stroke='currentColor'
        strokeWidth='1.6'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </svg>
  );
}

export default function Pagination({ count, page, defaultPage, siblings = 1, boundaries = 1, onPageChange, label = "Pagination", className = "" }) {
  const pagination = usePagination({
    count,
    page,
    defaultPage,
    siblings,
    boundaries,
    onPageChange,
  });

  const { items, direction, thumbIndex, canPrev, canNext } = pagination;

  const current = pagination.page;

  const reduced = useReducedMotion();
  const digits = String(pagination.count).length;
  const slot = slotFor(digits);

  const [spoken, setSpoken] = useState("");

  useEffect(() => {
    const timeout = setTimeout(() => {
      setSpoken(`Page ${current} of ${pagination.count}`);
    }, 500);

    return () => clearTimeout(timeout);
  }, [current, pagination.count]);

  return (
    <nav
      aria-label={label}
      className={`${styles.pagination} ${className}`}
    >
      <div className={styles.controls}>
        <button
          type='button'
          aria-label='Previous page'
          aria-disabled={!canPrev}
          onClick={() => canPrev && pagination.prev()}
          className={styles.arrow}
          data-disabled={!canPrev}
        >
          <Chevron flip />
        </button>

        <div className={styles.window}>
          <motion.span
            aria-hidden='true'
            initial={false}
            animate={{
              x: thumbIndex * (slot + GAP),
            }}
            transition={reduced ? STILL : CELL}
            style={{ width: slot }}
            className={styles.thumb}
          />

          <ol className={styles.numberList}>
            {items.map((item) => {
              if (typeof item !== "number") {
                return (
                  <li
                    key={item}
                    aria-hidden='true'
                    style={{ width: slot }}
                    className={styles.ellipsis}
                  >
                    &hellip;
                  </li>
                );
              }

              const selected = item === current;

              return (
                <li
                  key={`slot-${item}`}
                  style={{ width: slot }}
                  className={styles.numberSlot}
                >
                  <button
                    type='button'
                    aria-label={`Page ${item}`}
                    aria-current={selected ? "page" : undefined}
                    onClick={() => pagination.goTo(item)}
                    className={styles.numberButton}
                    data-selected={selected}
                  >
                    <motion.span
                      key={item}
                      initial={
                        reduced
                          ? false
                          : {
                              opacity: 0,
                              x: 8 * direction,
                            }
                      }
                      animate={{
                        opacity: 1,
                        x: 0,
                      }}
                      transition={reduced ? STILL : ROLL}
                    >
                      {item}
                    </motion.span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <button
          type='button'
          aria-label='Next page'
          aria-disabled={!canNext}
          onClick={() => canNext && pagination.next()}
          className={styles.arrow}
          data-disabled={!canNext}
        >
          <Chevron />
        </button>
      </div>

      <span
        role='status'
        className={styles.srOnly}
      >
        {spoken}
      </span>
    </nav>
  );
}
