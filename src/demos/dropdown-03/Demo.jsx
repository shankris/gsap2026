/* src/demos/dropdown-03/Demo.jsx */
"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, ChevronUp } from "lucide-react";

import items from "./data.json";
import styles from "./Demo.module.css";

const sides = ["bottom", "top", "right", "left"];
const alignments = ["start", "center", "end"];
const offsets = [0, 4, 8, 12, 16];

export default function Dropdown03() {
  const [selected, setSelected] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [side, setSide] = useState("bottom");
  const [align, setAlign] = useState("start");
  const [offset, setOffset] = useState(8);
  const [positionMode, setPositionMode] = useState("item-aligned");
  const [checkAnimation, setCheckAnimation] = useState("draw");
  const [activeIndex, setActiveIndex] = useState(0);

  const rootRef = useRef(null);
  const listRef = useRef(null);
  const triggerRef = useRef(null);

  const selectedItem = items.find((item) => item.value === selected);

  useEffect(() => {
    function handlePointerDown(event) {
      if (!rootRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    if (!isOpen || !listRef.current) return;

    const activeItem = listRef.current.querySelector(`[data-index="${activeIndex}"]`);

    activeItem?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, isOpen]);

  function chooseItem(item) {
    setSelected(item.value);
    setIsOpen(false);
    triggerRef.current?.focus();
  }

  function handleTriggerKeyDown(event) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();

      if (!isOpen) {
        setIsOpen(true);
        const selectedIndex = items.findIndex((item) => item.value === selected);
        setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
      } else {
        setActiveIndex((current) => (event.key === "ArrowDown" ? Math.min(current + 1, items.length - 1) : Math.max(current - 1, 0)));
      }
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();

      if (!isOpen) {
        setIsOpen(true);
      } else {
        chooseItem(items[activeIndex]);
      }
    }
  }

  function handleListKeyDown(event) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) => (event.key === "ArrowDown" ? Math.min(current + 1, items.length - 1) : Math.max(current - 1, 0)));
    }

    if (event.key === "Enter") {
      event.preventDefault();
      chooseItem(items[activeIndex]);
    }
  }

  function scrollList(direction) {
    if (!listRef.current) return;

    listRef.current.scrollBy({
      top: direction * 100,
      behavior: "smooth",
    });
  }

  return (
    <main className={styles.demo}>
      <section className={styles.stage}>
        <div className={styles.playground}>
          <div className={styles.toolbar}>
            <div className={styles.controlGroup}>
              <span className={styles.controlLabel}>Side</span>
              <div className={styles.segmented}>
                {sides.map((value) => (
                  <button
                    key={value}
                    type='button'
                    className={`${styles.segment} ${side === value ? styles.activeSegment : ""}`}
                    onClick={() => {
                      setSide(value);
                      setIsOpen(false);
                    }}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.controlGroup}>
              <span className={styles.controlLabel}>Align</span>
              <div className={styles.segmented}>
                {alignments.map((value) => (
                  <button
                    key={value}
                    type='button'
                    className={`${styles.segment} ${align === value ? styles.activeSegment : ""}`}
                    onClick={() => {
                      setAlign(value);
                      setIsOpen(false);
                    }}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.controlGroup}>
              <span className={styles.controlLabel}>Offset</span>
              <div className={styles.segmented}>
                {offsets.map((value) => (
                  <button
                    key={value}
                    type='button'
                    className={`${styles.segment} ${offset === value ? styles.activeSegment : ""}`}
                    onClick={() => {
                      setOffset(value);
                      setIsOpen(false);
                    }}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.controlGroup}>
              <span className={styles.controlLabel}>Width</span>
              <div className={styles.segmented}>
                {["item-aligned", "popper"].map((value) => (
                  <button
                    key={value}
                    type='button'
                    className={`${styles.segment} ${positionMode === value ? styles.activeSegment : ""}`}
                    onClick={() => {
                      setPositionMode(value);
                      setIsOpen(false);
                    }}
                  >
                    {value === "item-aligned" ? "Trigger" : "Popper"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className={styles.preview}>
            <div
              ref={rootRef}
              className={styles.selectRoot}
              data-side={side}
              data-align={align}
              data-offset={offset}
              data-mode={positionMode}
            >
              <button
                ref={triggerRef}
                type='button'
                className={`${styles.trigger} ${isOpen ? styles.triggerOpen : ""}`}
                aria-haspopup='listbox'
                aria-expanded={isOpen}
                onClick={() => {
                  if (!isOpen) {
                    const selectedIndex = items.findIndex((item) => item.value === selected);
                    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
                  }
                  setIsOpen((current) => !current);
                }}
                onKeyDown={handleTriggerKeyDown}
              >
                <span className={selectedItem ? styles.triggerValue : styles.triggerPlaceholder}>{selectedItem?.label || "Select a fruit"}</span>

                <motion.span
                  className={styles.triggerIcon}
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChevronDown
                    size={17}
                    strokeWidth={1.8}
                  />
                </motion.span>
              </button>

              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    className={styles.popup}
                    role='presentation'
                    initial={{
                      opacity: 0,
                      scale: 0.96,
                      y: side === "top" ? 5 : side === "bottom" ? -5 : 0,
                      x: side === "left" ? 5 : side === "right" ? -5 : 0,
                    }}
                    animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                    exit={{
                      opacity: 0,
                      scale: 0.97,
                      transition: { duration: 0.12 },
                    }}
                    transition={{
                      duration: 0.18,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <div className={styles.groupLabel}>Fruits</div>

                    <button
                      type='button'
                      className={styles.scrollButton}
                      aria-label='Scroll options up'
                      onClick={() => scrollList(-1)}
                    >
                      <ChevronUp size={15} />
                    </button>

                    <div
                      ref={listRef}
                      className={styles.options}
                      role='listbox'
                      aria-label='Fruits'
                      onKeyDown={handleListKeyDown}
                      tabIndex={-1}
                    >
                      {items.map((item, index) => {
                        const isSelected = selected === item.value;
                        const isActive = activeIndex === index;

                        return (
                          <button
                            key={item.value}
                            type='button'
                            role='option'
                            aria-selected={isSelected}
                            data-index={index}
                            className={`${styles.option} ${isActive ? styles.activeOption : ""}`}
                            onMouseEnter={() => setActiveIndex(index)}
                            onClick={() => chooseItem(item)}
                          >
                            <span>{item.label}</span>

                            <AnimatePresence mode='wait'>
                              {isSelected && (
                                <motion.span
                                  className={styles.checkIcon}
                                  initial={checkAnimation === "draw" ? { opacity: 0 } : { opacity: 0, scale: 0.5 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  exit={{ opacity: 0, scale: 0.5 }}
                                  transition={{ duration: 0.18 }}
                                >
                                  <Check
                                    size={16}
                                    strokeWidth={2.2}
                                  />
                                </motion.span>
                              )}
                            </AnimatePresence>
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type='button'
                      className={styles.scrollButton}
                      aria-label='Scroll options down'
                      onClick={() => scrollList(1)}
                    >
                      <ChevronDown size={15} />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className={styles.footer}>
            <span>Animated select component</span>
            <button
              type='button'
              className={styles.resetButton}
              onClick={() => {
                setSelected(null);
                setSide("bottom");
                setAlign("start");
                setOffset(8);
                setPositionMode("item-aligned");
                setCheckAnimation("draw");
                setIsOpen(false);
              }}
            >
              Reset
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
