"use client";

// src/demos/heatmap-01/components/HeatCells.jsx

import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { useReducedMotion } from "motion/react";
import styles from "./HeatCells.module.css";

const ROWS = 7;
const WAVE = 14;

const TONES = {
  green: "#06B457",
  blue: "#0F6FFF",
  violet: "#7A3DFF",
  orange: "#FF5A12",
  pink: "#F02D92",
};

const SHADE = [0, 0.26, 0.48, 0.72, 1];

export function useHeatCells({ data, levels = 4 }) {
  const [active, setActive] = useState(null);

  const count = data.length;

  const peak = useMemo(() => data.reduce((max, day) => Math.max(max, day.value), 0), [data]);

  const total = useMemo(() => data.reduce((sum, day) => sum + day.value, 0), [data]);

  const cells = useMemo(
    () =>
      data.map((day, index) => ({
        ...day,
        index,
        column: Math.floor(index / ROWS),
        row: index % ROWS,
        level: day.value <= 0 || peak <= 0 ? 0 : Math.max(1, Math.ceil((day.value / peak) * levels)),
      })),
    [data, levels, peak],
  );

  useEffect(() => {
    setActive((current) => (current !== null && current >= count ? null : current));
  }, [count]);

  const onKeyDown = useCallback(
    (event) => {
      if (!count) return;

      const at = active ?? count - 1;

      const movement = {
        ArrowUp: -1,
        ArrowDown: 1,
        ArrowLeft: -ROWS,
        ArrowRight: ROWS,
      };

      if (event.key === "Escape") {
        setActive(null);
        return;
      }

      let next;

      if (event.key === "Home") {
        next = 0;
      } else if (event.key === "End") {
        next = count - 1;
      } else if (movement[event.key] !== undefined) {
        next = at + movement[event.key];
      } else {
        return;
      }

      event.preventDefault();

      setActive(Math.min(count - 1, Math.max(0, next)));
    },
    [active, count],
  );

  return {
    cells,
    columns: Math.ceil(count / ROWS),
    active,
    total,
    peak,
    setActive,
    grid: {
      tabIndex: 0,
      onKeyDown,
      onBlur: () => setActive(null),
      onPointerLeave: () => setActive(null),
    },
  };
}

export default function HeatCells({ data, levels = 4, label, unit = "", tone = "green", className = "" }) {
  const reduced = useReducedMotion();
  const id = useId();

  const { cells, columns, active, total, setActive, grid } = useHeatCells({ data, levels });

  const [arrived, setArrived] = useState(false);

  useEffect(() => {
    setArrived(true);
  }, []);

  const day = active !== null ? cells[active] : null;

  const scale = Array.from({ length: levels + 1 }, (_, index) => (index === 0 ? 0 : Math.min(1, index / levels)));

  const heatColor = TONES[tone] ?? TONES.green;

  return (
    <div
      className={`${styles.root} ${className}`}
      style={{ "--heat": heatColor }}
    >
      <div className={styles.readout}>
        <span className={styles.readoutLabel}>{day ? day.label : label}</span>

        <span className={styles.readoutValue}>
          <strong>{(day ? day.value : total).toLocaleString("en-US")}</strong>
          {unit ? ` ${unit}` : ""}
        </span>
      </div>

      <div
        role='grid'
        aria-label={label}
        aria-activedescendant={day ? `${id}-${day.index}` : undefined}
        tabIndex={0}
        onKeyDown={grid.onKeyDown}
        onBlur={grid.onBlur}
        onPointerLeave={grid.onPointerLeave}
        className={styles.grid}
        style={{
          gridTemplateRows: `repeat(${ROWS}, 11px)`,
          gridTemplateColumns: `repeat(${columns}, 11px)`,
        }}
      >
        {cells.map((cell) => {
          const selected = cell.index === active;

          const near = day && !selected && Math.abs(cell.column - day.column) <= 1 && Math.abs(cell.row - day.row) <= 1;

          const transform = !arrived ? "scale(0.4)" : selected ? "scale(1.28)" : near ? "scale(1.1)" : "scale(1)";

          return (
            <span
              key={cell.index}
              id={`${id}-${cell.index}`}
              role='gridcell'
              aria-label={`${cell.label}: ${cell.value}${unit ? ` ${unit}` : ""}`}
              aria-selected={selected}
              onPointerEnter={() => setActive(cell.index)}
              className={`${styles.cell} ${selected ? styles.selected : ""}`}
              style={{
                opacity: arrived ? 1 : 0,
                transform,
                transitionDelay: reduced || selected || active !== null ? "0ms" : `${(cell.column + cell.row) * WAVE}ms`,
              }}
            >
              <span
                className={styles.cellFill}
                aria-hidden='true'
                style={{
                  opacity: scale[cell.level] ?? 1,
                }}
              />
            </span>
          );
        })}
      </div>

      <div className={styles.legend}>
        <span>Less</span>

        {scale.map((opacity, index) => (
          <span
            key={index}
            className={styles.legendCell}
            aria-hidden='true'
          >
            <span style={{ opacity }} />
          </span>
        ))}

        <span>More</span>
      </div>
    </div>
  );
}
