"use client";

// src/demos/list-03-reorder/components/ReorderList.jsx

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Reorder, useReducedMotion } from "motion/react";
import styles from "./ReorderList.module.css";

const CELL = {
  type: "spring",
  stiffness: 520,
  damping: 34,
  mass: 0.45,
};

const INSTANT = { duration: 0 };

function moveItem(items, from, to) {
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function useReorderList({ items, getId, getLabel, onReorder, onCommit, disabled = false }) {
  const [grabbed, setGrabbed] = useState(null);
  const [dragging, setDragging] = useState(null);
  const [spoken, setSpoken] = useState("");

  const live = useRef(items);
  const snapshot = useRef(null);
  const emit = useRef(onReorder);
  const settle = useRef(onCommit);
  const cancelled = useRef(false);

  live.current = items;
  emit.current = onReorder;
  settle.current = onCommit;

  const indexOf = useCallback((id) => live.current.findIndex((item) => getId(item) === id), [getId]);

  const grab = useCallback(
    (id) => {
      if (disabled) return;

      const index = indexOf(id);
      if (index < 0) return;

      snapshot.current = [...live.current];
      cancelled.current = false;
      setGrabbed(id);

      const item = live.current[index];

      setSpoken(`${getLabel(item)} grabbed, position ${index + 1} of ${live.current.length}.`);
    },
    [disabled, getLabel, indexOf],
  );

  const drop = useCallback(
    (id) => {
      if (snapshot.current === null) return;

      const index = indexOf(id);
      const item = live.current[index];

      snapshot.current = null;
      setGrabbed(null);

      if (item) {
        setSpoken(`${getLabel(item)} dropped at position ${index + 1}.`);
      }

      settle.current?.([...live.current]);
    },
    [getLabel, indexOf],
  );

  const cancel = useCallback(() => {
    if (snapshot.current === null) return;

    cancelled.current = true;
    emit.current([...snapshot.current]);

    snapshot.current = null;
    setGrabbed(null);
    setDragging(null);
    setSpoken("Reorder cancelled, original order restored.");
  }, []);

  const step = useCallback(
    (id, delta) => {
      const from = indexOf(id);
      const to = from + delta;

      if (from < 0 || to < 0 || to >= live.current.length) return;

      const next = moveItem(live.current, from, to);

      emit.current(next);

      const item = next[to];

      setSpoken(`${getLabel(item)}, position ${to + 1} of ${next.length}.`);

      if (snapshot.current === null) {
        settle.current?.(next);
      }
    },
    [getLabel, indexOf],
  );

  const rowKeyDown = useCallback(
    (id) => (event) => {
      if (disabled || event.target !== event.currentTarget) return;

      const held = grabbed === id;

      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();

        if (held) {
          drop(id);
        } else {
          grab(id);
        }

        return;
      }

      if ((event.key === "ArrowUp" || event.key === "ArrowDown") && held) {
        event.preventDefault();
        step(id, event.key === "ArrowUp" ? -1 : 1);
        return;
      }

      if (event.key === "Escape" && held) {
        event.preventDefault();
        cancel();
      }
    },
    [disabled, grabbed, grab, drop, step, cancel],
  );

  const onDragStart = useCallback((id) => {
    snapshot.current = [...live.current];
    cancelled.current = false;
    setDragging(id);
  }, []);

  const onDragEnd = useCallback(
    (id) => {
      setDragging(null);

      if (cancelled.current) {
        cancelled.current = false;
        return;
      }

      snapshot.current = null;

      const index = indexOf(id);
      const item = live.current[index];

      if (item) {
        setSpoken(`${getLabel(item)} dropped at position ${index + 1}.`);
      }

      settle.current?.([...live.current]);
    },
    [getLabel, indexOf],
  );

  return {
    grabbed,
    dragging,
    spoken,
    grab,
    drop,
    cancel,
    rowKeyDown,
    onDragStart,
    onDragEnd,
  };
}

export function ReorderList({ items, getId, getLabel, onReorder, onCommit, children, label, disabled = false, className = "" }) {
  const list = useReorderList({
    items,
    getId,
    getLabel,
    onReorder,
    onCommit,
    disabled,
  });

  const reduced = useReducedMotion() === true;
  const hintId = useId();

  useEffect(() => {
    if (!list.dragging) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        list.cancel();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [list.dragging, list.cancel]);

  return (
    <div className={`${styles.wrapper} ${className}`}>
      <Reorder.Group
        axis='y'
        values={items}
        onReorder={onReorder}
        aria-label={label}
        className={styles.list}
      >
        {items.map((item) => {
          const id = getId(item);
          const held = list.grabbed === id;
          const lifted = held || list.dragging === id;

          return (
            <Reorder.Item
              key={id}
              value={item}
              drag={disabled ? false : "y"}
              dragListener={!disabled}
              tabIndex={disabled ? -1 : 0}
              aria-describedby={hintId}
              aria-pressed={held}
              role='button'
              onKeyDown={list.rowKeyDown(id)}
              onDragStart={() => list.onDragStart(id)}
              onDragEnd={() => list.onDragEnd(id)}
              onBlur={() => {
                if (held) list.cancel();
              }}
              transition={reduced ? INSTANT : CELL}
              whileDrag={reduced ? undefined : { scale: 1.02 }}
              className={[styles.row, lifted ? styles.lifted : "", held ? styles.held : "", disabled ? styles.disabled : ""].join(" ")}
            >
              <span
                className={styles.grip}
                aria-hidden='true'
              >
                <svg
                  width='10'
                  height='16'
                  viewBox='0 0 10 16'
                  fill='currentColor'
                >
                  <circle
                    cx='2.5'
                    cy='2.5'
                    r='1.2'
                  />
                  <circle
                    cx='7.5'
                    cy='2.5'
                    r='1.2'
                  />
                  <circle
                    cx='2.5'
                    cy='8'
                    r='1.2'
                  />
                  <circle
                    cx='7.5'
                    cy='8'
                    r='1.2'
                  />
                  <circle
                    cx='2.5'
                    cy='13.5'
                    r='1.2'
                  />
                  <circle
                    cx='7.5'
                    cy='13.5'
                    r='1.2'
                  />
                </svg>
              </span>

              <span className={styles.srOnly}>{getLabel(item)}</span>

              <div
                className={styles.content}
                aria-hidden='true'
              >
                {children(item)}
              </div>
            </Reorder.Item>
          );
        })}
      </Reorder.Group>

      <span
        id={hintId}
        className={styles.srOnly}
      >
        Drag to reorder. With the keyboard, Space grabs the row, arrow keys move it, Space drops it, and Escape restores the original order.
      </span>

      <span
        role='status'
        aria-live='polite'
        className={styles.srOnly}
      >
        {list.spoken}
      </span>
    </div>
  );
}
