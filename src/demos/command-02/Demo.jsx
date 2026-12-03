"use client";

// src/demos/command-02/Demo.jsx

import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./Demo.module.css";
import { COMMANDS } from "./commands";

export default function Command02() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const inputRef = useRef(null);
  const listRef = useRef(null);
  const previousFocusRef = useRef(null);

  const results = useMemo(() => {
    return COMMANDS.filter((command) => command.label.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 30);
  }, [query]);

  // Global keyboard shortcut and Escape handling.
  useEffect(() => {
    const onGlobalKeyDown = (event) => {
      const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
      const modifierPressed = isMac ? event.metaKey : event.ctrlKey;

      const isPaletteShortcut = modifierPressed && event.shiftKey && event.key.toLowerCase() === "p";

      if (isPaletteShortcut) {
        event.preventDefault();

        if (!open) {
          previousFocusRef.current = document.activeElement;
        }

        setOpen((current) => !current);
      }

      if (event.key === "Escape" && open) {
        event.preventDefault();
        setOpen(false);
      }
    };

    window.addEventListener("keydown", onGlobalKeyDown);

    return () => {
      window.removeEventListener("keydown", onGlobalKeyDown);
    };
  }, [open]);

  // Focus the search field when opened.
  useEffect(() => {
    if (!open) {
      previousFocusRef.current?.focus?.();
      return;
    }

    setQuery("");
    setActiveIndex(0);

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [open]);

  // Reset selection whenever the search changes.
  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  // Keep the active result visible.
  useEffect(() => {
    if (!open || results.length === 0) return;

    const item = listRef.current?.children[activeIndex];
    item?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open, results.length]);

  const executeCommand = (command) => {
    if (!command) return;

    setOpen(false);
    command.action?.();
  };

  // Keyboard navigation inside the search field.
  const onInputKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();

      if (results.length === 0) return;

      setActiveIndex((current) => Math.min(current + 1, results.length - 1));
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      if (results.length === 0) return;

      setActiveIndex((current) => Math.max(current - 1, 0));
    }

    if (event.key === "Enter") {
      event.preventDefault();
      executeCommand(results[activeIndex]);
    }
  };

  if (!open) {
    return (
      <div className={styles.demoTrigger}>
        <p className={styles.demoHint}>
          Press <span>Ctrl + Shift + P</span> to view the Command Palette
        </p>
      </div>
    );
  }
  return (
    <div
      className={styles.overlay}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          setOpen(false);
        }
      }}
    >
      <section
        className={styles.palette}
        role='dialog'
        aria-modal='true'
        aria-label='Command palette'
      >
        <input
          ref={inputRef}
          type='text'
          role='combobox'
          aria-label='Search commands'
          aria-expanded='true'
          aria-controls='command-02-results'
          aria-autocomplete='list'
          autoComplete='off'
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={onInputKeyDown}
          placeholder='Search keyord or command...'
          className={styles.input}
        />

        <ul
          id='command-02-results'
          className={styles.list}
          ref={listRef}
          role='listbox'
        >
          {results.length === 0 ? (
            <li
              className={styles.empty}
              role='status'
            >
              No results
            </li>
          ) : (
            results.map((command, index) => (
              <li
                key={command.id}
                className={styles.listItem}
                role='option'
                aria-selected={index === activeIndex}
              >
                <button
                  type='button'
                  className={`${styles.item} ${index === activeIndex ? styles.active : ""}`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => executeCommand(command)}
                  tabIndex={-1}
                >
                  <span>{command.label}</span>

                  {command.shortcut && <kbd className={styles.kbd}>{command.shortcut}</kbd>}
                </button>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
