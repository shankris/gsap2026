"use client";

// src/demos/filter-02/components/FilterGrid.jsx

import { useCallback, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import styles from "./FilterGrid.module.css";

const CELL = {
  type: "spring",
  stiffness: 520,
  damping: 34,
  mass: 0.45,
};

const MOVE = {
  type: "spring",
  stiffness: 260,
  damping: 34,
  mass: 0.8,
};

const EASE = [0.23, 1, 0.32, 1];

const LEAVE = {
  duration: 0.14,
  ease: [0.4, 0, 1, 1],
};

const INSTANT = { duration: 0 };

export function useFilterGrid({ items, filters, value, defaultValue, onValueChange }) {
  const fallback = filters[0]?.id ?? "";
  const [internal, setInternal] = useState(() => defaultValue ?? fallback);

  const requested = value ?? internal;
  const current = filters.find((filter) => filter.id === requested) ?? filters[0];

  const active = current?.id ?? fallback;

  const emit = useRef(onValueChange);
  emit.current = onValueChange;

  const counts = useMemo(() => {
    const next = {};

    for (const filter of filters) {
      let count = 0;

      for (const item of items) {
        if (filter.match(item)) count += 1;
      }

      next[filter.id] = count;
    }

    return next;
  }, [filters, items]);

  const visible = useMemo(() => {
    const filter = filters.find((item) => item.id === active);

    if (!filter) return [...items];

    return items.filter((item) => filter.match(item));
  }, [filters, items, active]);

  const select = useCallback(
    (id) => {
      if (value === undefined) {
        setInternal(id);
      }

      if (id !== active) {
        emit.current?.(id);
      }
    },
    [value, active],
  );

  return {
    active,
    activeLabel: current?.label ?? "",
    select,
    visible,
    counts,
    total: items.length,
  };
}

export function FilterGrid({ items, filters, getKey, renderItem, label, value, defaultValue, onValueChange, columns = 3, rowHeight = 72, maxRows = 4, gap = 8, emptyLabel = "Nothing matches this filter", className = "" }) {
  const uid = useId();
  const gridId = `${uid}-grid`;
  const reduced = useReducedMotion();

  const { active, activeLabel, select, visible, counts, total } = useFilterGrid({
    items,
    filters,
    value,
    defaultValue,
    onValueChange,
  });

  const gridRef = useRef(null);
  const chipRefs = useRef([]);
  const heldFocus = useRef(false);

  const cols = Math.max(1, Math.floor(columns));
  const limit = Math.max(1, Math.floor(maxRows));

  const rows = Math.min(Math.max(1, Math.ceil(total / cols)), limit);

  const boxHeight = rows * rowHeight + (rows - 1) * gap;

  const activeIndex = Math.max(
    0,
    filters.findIndex((filter) => filter.id === active),
  );

  const capped = Math.ceil(total / cols) > limit;

  const choose = useCallback(
    (id) => {
      const grid = gridRef.current;

      heldFocus.current = Boolean(grid && grid.contains(document.activeElement) && grid !== document.activeElement);

      select(id);
    },
    [select],
  );

  const settle = useCallback(() => {
    if (!heldFocus.current) return;

    heldFocus.current = false;

    const grid = gridRef.current;

    if (grid && !grid.contains(document.activeElement)) {
      grid.focus();
    }
  }, []);

  const go = useCallback(
    (index) => {
      if (!filters.length) return;

      const nextIndex = (index + filters.length) % filters.length;

      const next = filters[nextIndex];

      chipRefs.current[nextIndex]?.focus();
      choose(next.id);
    },
    [filters, choose],
  );

  const handleKeyDown = (event, index) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      go(index + 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      go(index - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      go(0);
    } else if (event.key === "End") {
      event.preventDefault();
      go(filters.length - 1);
    }
  };

  const itemTransition = reduced
    ? INSTANT
    : {
        layout: MOVE,
        duration: 0.2,
        ease: EASE,
      };

  const exitTransition = reduced ? INSTANT : LEAVE;

  return (
    <div className={`${styles.wrapper} ${className}`}>
      <div
        className={styles.filters}
        role='radiogroup'
        aria-label={label}
        aria-controls={gridId}
      >
        {filters.map((filter, index) => {
          const selected = index === activeIndex;

          return (
            <button
              key={filter.id}
              ref={(node) => {
                chipRefs.current[index] = node;
              }}
              type='button'
              role='radio'
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              className={`${styles.filterButton} ${selected ? styles.filterSelected : ""}`}
              onClick={() => choose(filter.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              {selected && (
                <motion.span
                  aria-hidden='true'
                  className={styles.activeThumb}
                  layoutId={reduced ? undefined : `${uid}-thumb`}
                  transition={CELL}
                />
              )}

              <span className={styles.filterContent}>
                <span className={styles.filterLabel}>{filter.label}</span>

                <span className={styles.filterCount}>{counts[filter.id] ?? 0}</span>
              </span>

              <span className={styles.srOnly}>
                {filter.label}, {counts[filter.id] ?? 0} of {total}
              </span>
            </button>
          );
        })}
      </div>

      <div className={styles.gridFrame}>
        <ul
          id={gridId}
          ref={gridRef}
          tabIndex={-1}
          className={`${styles.grid} ${capped ? styles.gridScrollable : ""}`}
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gridAutoRows: `${rowHeight}px`,
            gap: `${gap}px`,
            height: `${boxHeight}px`,
          }}
        >
          <AnimatePresence
            initial={false}
            mode='popLayout'
            onExitComplete={settle}
          >
            {visible.map((item) => (
              <motion.li
                key={getKey(item)}
                layout={reduced ? false : "position"}
                initial={reduced ? false : { opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{
                  opacity: 0,
                  scale: 0.98,
                  transition: exitTransition,
                }}
                transition={itemTransition}
                className={styles.gridItem}
              >
                {renderItem(item)}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>

        <AnimatePresence initial={false}>
          {visible.length === 0 && (
            <motion.div
              key='empty'
              className={styles.emptyState}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{
                opacity: 0,
                transition: exitTransition,
              }}
              transition={reduced ? INSTANT : { duration: 0.2, ease: EASE }}
            >
              <span>{emptyLabel}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p
        className={styles.srOnly}
        aria-live='polite'
      >
        {activeLabel}: {visible.length} of {total} shown
      </p>
    </div>
  );
}

export default FilterGrid;
