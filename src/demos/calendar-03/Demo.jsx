"use client";

// src/demos/calendar-03/Demo.jsx

import { useState } from "react";
import styles from "./Demo.module.css";

const today = new Date();
today.setHours(0, 0, 0, 0);

const startOfWeek = (date) => {
  const result = new Date(date);
  result.setDate(result.getDate() - ((result.getDay() + 6) % 7));
  result.setHours(0, 0, 0, 0);
  return result;
};

const sameDay = (a, b) => a.toDateString() === b.toDateString();

const monthLabel = (date) =>
  new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(date);

const weekdayLabel = (date) =>
  new Intl.DateTimeFormat("en-US", {
    weekday: "long",
  }).format(date);

const dateLabel = (date) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);

export default function Demo() {
  const [selected, setSelected] = useState(today);
  const [expanded, setExpanded] = useState(false);
  const [viewMonth, setViewMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const weekStart = startOfWeek(selected);
  const monthStart = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 1);
  const gridStart = startOfWeek(monthStart);

  const days = expanded
    ? Array.from({ length: 42 }, (_, i) => {
        const date = new Date(gridStart);
        date.setDate(gridStart.getDate() + i);
        return date;
      })
    : Array.from({ length: 7 }, (_, i) => {
        const date = new Date(weekStart);
        date.setDate(weekStart.getDate() + i);
        return date;
      });

  const changeView = (direction) => {
    if (expanded) {
      setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + direction, 1));
    } else {
      const next = new Date(selected);
      next.setDate(next.getDate() + direction * 7);
      if (next < today) return;
      setSelected(next);
      setViewMonth(new Date(next.getFullYear(), next.getMonth(), 1));
    }
  };

  const selectDate = (date) => {
    if (date < today) return;
    setSelected(date);
    if (date.getMonth() !== viewMonth.getMonth() || date.getFullYear() !== viewMonth.getFullYear()) {
      setViewMonth(new Date(date.getFullYear(), date.getMonth(), 1));
    }
  };

  const handleKeyDown = (event) => {
    const offsets = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };

    if (!offsets[event.key]) return;
    event.preventDefault();

    const next = new Date(selected);
    next.setDate(next.getDate() + offsets[event.key]);
    selectDate(next);
  };

  const toggleExpanded = () => {
    if (!expanded) {
      setViewMonth(new Date(selected.getFullYear(), selected.getMonth(), 1));
    }
    setExpanded(!expanded);
  };

  const relativeDate = sameDay(selected, today) ? "Today" : selected > today ? `In ${Math.round((selected - today) / 86400000)} days` : `${Math.round((today - selected) / 86400000)} days ago`;

  return (
    <main className={styles.stage}>
      <section
        className={styles.calendar}
        onKeyDown={handleKeyDown}
      >
        <header className={styles.header}>
          <h2>{monthLabel(expanded ? viewMonth : selected)}</h2>

          <div className={styles.controls}>
            <button
              onClick={() => changeView(-1)}
              aria-label='Previous'
            >
              <svg viewBox='0 0 24 24'>
                <path d='M14.5 6 8.5 12l6 6' />
              </svg>
            </button>
            <button
              onClick={() => changeView(1)}
              aria-label='Next'
            >
              <svg viewBox='0 0 24 24'>
                <path d='m9.5 6 6 6-6 6' />
              </svg>
            </button>
            <button
              className={styles.toggle}
              onClick={toggleExpanded}
              aria-label={expanded ? "Show one week" : "Show the whole month"}
              aria-expanded={expanded}
            >
              <svg viewBox='0 0 24 24'>
                <path d={expanded ? "m6 14.5 6-6 6 6" : "m6 9.5 6 6 6-6"} />
              </svg>
            </button>
          </div>
        </header>

        <div className={styles.weekdays}>
          {["MO", "TU", "WE", "TH", "FR", "SA", "SU"].map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>

        <div className={`${styles.days} ${expanded ? styles.expanded : ""}`}>
          {days.map((date) => {
            const isSelected = sameDay(date, selected);
            const isOtherMonth = date.getMonth() !== viewMonth.getMonth();
            const isPast = date < today;

            return (
              <button
                key={date.toDateString()}
                className={`${styles.day} ${isOtherMonth && expanded ? styles.out : ""} ${isSelected ? styles.selected : ""}`}
                onClick={() => selectDate(date)}
                disabled={isPast}
                aria-pressed={isSelected}
                aria-label={dateLabel(date)}
                tabIndex={isSelected ? 0 : -1}
              >
                {date.getDate()}
              </button>
            );
          })}
        </div>

        <div
          className={styles.grab}
          onClick={toggleExpanded}
        >
          <span />
        </div>

        <footer className={styles.footer}>
          <p className={styles.weekday}>{weekdayLabel(selected)}</p>
          <p className={styles.date}>
            <strong>{dateLabel(selected)}</strong>
            <span>{relativeDate}</span>
          </p>
        </footer>
      </section>
    </main>
  );
}
