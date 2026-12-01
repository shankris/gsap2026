/* src/demos/dropdown-05/Demo.jsx */
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, X } from "lucide-react";
import styles from "./Demo.module.css";

const frameworks = ["Next.js", "SvelteKit", "Nuxt.js", "Remix", "Astro"];

export default function Dropdown05({ side = "bottom", sideOffset = 6, align = "start", alignOffset = 0, checkAnimation = "draw" }) {
  const rootRef = useRef(null);
  const inputRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const filteredItems = useMemo(() => {
    const value = query.trim().toLowerCase();

    if (!value) return frameworks;

    return frameworks.filter((item) => item.toLowerCase().includes(value));
  }, [query]);

  useEffect(() => {
    function handlePointerDown(event) {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  function selectItem(item) {
    setSelected(item);
    setQuery("");
    setOpen(false);
    inputRef.current?.blur();
  }

  function clearSelection() {
    setSelected("");
    setQuery("");
    setActiveIndex(0);
    setOpen(true);
    inputRef.current?.focus();
  }

  function handleKeyDown(event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((current) => Math.min(current + 1, filteredItems.length - 1));
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((current) => Math.max(current - 1, 0));
    }

    if (event.key === "Enter" && open && filteredItems[activeIndex]) {
      event.preventDefault();
      selectItem(filteredItems[activeIndex]);
    }

    if (event.key === "Escape") {
      setOpen(false);
    }
  }

  const popupPosition = side === "top" ? styles.popupTop : styles.popupBottom;
  const popupAlignment = align === "center" ? styles.alignCenter : align === "end" ? styles.alignEnd : styles.alignStart;

  return (
    <div className={styles.demo}>
      <div className={styles.stage}>
        <div
          className={styles.combobox}
          ref={rootRef}
        >
          <div className={`${styles.inputGroup} ${open ? styles.inputFocused : ""}`}>
            <input
              ref={inputRef}
              className={styles.input}
              type='text'
              role='combobox'
              aria-label='Select a framework'
              aria-autocomplete='list'
              aria-expanded={open}
              aria-controls='dropdown-05-options'
              placeholder='Select a framework'
              value={selected || query}
              onChange={(event) => {
                setQuery(event.target.value);
                setSelected("");
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              onKeyDown={handleKeyDown}
            />

            <div className={styles.inputActions}>
              {selected || query ? (
                <button
                  type='button'
                  className={styles.iconButton}
                  aria-label='Clear selection'
                  onClick={clearSelection}
                >
                  <X
                    size={15}
                    strokeWidth={2}
                  />
                </button>
              ) : null}

              <button
                type='button'
                className={styles.iconButton}
                aria-label={open ? "Close options" : "Open options"}
                aria-expanded={open}
                onClick={() => {
                  setOpen((current) => !current);
                  inputRef.current?.focus();
                }}
              >
                <ChevronDown
                  size={16}
                  strokeWidth={2}
                  className={`${styles.chevron} ${open ? styles.chevronOpen : ""}`}
                />
              </button>
            </div>
          </div>

          <AnimatePresence>
            {open && (
              <motion.div
                className={`${styles.popup} ${popupPosition} ${popupAlignment}`}
                style={{
                  "--side-offset": `${sideOffset}px`,
                  "--align-offset": `${alignOffset}px`,
                }}
                initial={{
                  opacity: 0,
                  y: side === "top" ? 6 : -6,
                  scale: 0.98,
                }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{
                  opacity: 0,
                  y: side === "top" ? 6 : -6,
                  scale: 0.98,
                }}
                transition={{ duration: 0.16, ease: "easeOut" }}
              >
                {filteredItems.length > 0 ? (
                  <div
                    id='dropdown-05-options'
                    className={styles.options}
                    role='listbox'
                  >
                    {filteredItems.map((item, index) => {
                      const isSelected = selected === item;
                      const isActive = activeIndex === index;

                      return (
                        <button
                          key={item}
                          type='button'
                          role='option'
                          aria-selected={isSelected}
                          className={`${styles.option} ${isActive ? styles.optionActive : ""}`}
                          onMouseEnter={() => setActiveIndex(index)}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => selectItem(item)}
                        >
                          <span>{item}</span>

                          {isSelected && (
                            <span className={`${styles.check} ${checkAnimation === "pop" ? styles.checkPop : styles.checkDraw}`}>
                              <Check
                                size={16}
                                strokeWidth={2.2}
                              />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className={styles.empty}>No items found.</div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
