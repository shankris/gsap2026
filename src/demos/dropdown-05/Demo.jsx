"use client";

// src/demos/dropdown-05/Demo.jsx

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronsUpDown, ChevronUp, ChevronDown } from "lucide-react";
import items from "./data.json";
import styles from "./Demo.module.css";

const easeOut = [0.215, 0.61, 0.355, 1];

export default function Demo() {
  const [selected, setSelected] = useState("");
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);

  const triggerRef = useRef(null);
  const popupRef = useRef(null);
  const optionsRef = useRef(null);
  const itemRefs = useRef([]);
  const closeTimerRef = useRef(null);

  const reduceMotion = useReducedMotion();

  const selectedItem = items.find((item) => item.value === selected);
  const selectedIndex = items.findIndex((item) => item.value === selected);

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const closePopup = (restoreFocus = false) => {
    clearCloseTimer();
    setOpen(false);
    setHighlighted(-1);

    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  };

  const openPopup = () => {
    clearCloseTimer();
    setHighlighted(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  };

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!triggerRef.current?.contains(event.target) && !popupRef.current?.contains(event.target)) {
        closePopup();
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && open) {
        event.preventDefault();
        closePopup(true);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      clearCloseTimer();
    };
  }, [open]);

  useEffect(() => {
    if (open && highlighted >= 0) {
      itemRefs.current[highlighted]?.scrollIntoView({
        block: "nearest",
        behavior: reduceMotion ? "auto" : "smooth",
      });
    }
  }, [open, highlighted, reduceMotion]);

  const selectItem = (value) => {
    const isDifferent = value !== selected;

    if (!isDifferent) {
      closePopup(true);
      return;
    }

    setSelected(value);

    // Allow the checkmark animation to finish before closing.
    closeTimerRef.current = window.setTimeout(() => {
      closePopup(true);
    }, 250);
  };

  const handleTriggerKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();

      if (!open) {
        openPopup();
      } else {
        setHighlighted((current) => Math.min(current + 1, items.length - 1));
      }
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      if (!open) {
        setHighlighted(items.length - 1);
        setOpen(true);
      } else {
        setHighlighted((current) => Math.max(current - 1, 0));
      }
    }

    if (event.key === "Enter" || event.key === " ") {
      if (!open) {
        event.preventDefault();
        openPopup();
      } else if (highlighted >= 0) {
        event.preventDefault();
        selectItem(items[highlighted].value);
      }
    }

    if (event.key === "Home" && open) {
      event.preventDefault();
      setHighlighted(0);
    }

    if (event.key === "End" && open) {
      event.preventDefault();
      setHighlighted(items.length - 1);
    }
  };

  const popupVariants = {
    hidden: {
      opacity: 0,
      scale: reduceMotion ? 1 : 0.9,
    },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: reduceMotion ? 0.12 : 0.22,
        ease: easeOut,
      },
    },
    exit: {
      opacity: 0,
      scale: reduceMotion ? 1 : 0.9,
      transition: {
        duration: reduceMotion ? 0.1 : 0.18,
        ease: easeOut,
      },
    },
  };

  return (
    <main className={styles.stage}>
      <section className={styles.demo}>
        <div className={styles.selectWrapper}>
          <button
            ref={triggerRef}
            type='button'
            className={styles.trigger}
            aria-haspopup='listbox'
            aria-expanded={open}
            onClick={() => {
              if (open) {
                closePopup();
              } else {
                openPopup();
              }
            }}
            onKeyDown={handleTriggerKeyDown}
          >
            <span className={styles.valueViewport}>
              <AnimatePresence
                mode='sync'
                initial={false}
              >
                <motion.span
                  key={selected || "placeholder"}
                  className={selected ? styles.selectedValue : styles.placeholder}
                  initial={{
                    opacity: 0,
                    y: reduceMotion ? 0 : 6,
                    filter: reduceMotion ? "blur(0px)" : "blur(4px)",
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    filter: "blur(0px)",
                  }}
                  exit={{
                    opacity: 0,
                    y: reduceMotion ? 0 : -6,
                    filter: reduceMotion ? "blur(0px)" : "blur(4px)",
                  }}
                  transition={{
                    duration: reduceMotion ? 0.12 : 0.4,
                    ease: easeOut,
                  }}
                >
                  {selectedItem?.label || "Select a fruit"}
                </motion.span>
              </AnimatePresence>
            </span>

            <ChevronsUpDown
              size={16}
              strokeWidth={1.8}
            />
          </button>

          <AnimatePresence>
            {open && (
              <motion.div
                ref={popupRef}
                className={styles.popup}
                role='listbox'
                aria-label='Fruits'
                variants={popupVariants}
                initial='hidden'
                animate='visible'
                exit='exit'
                style={{ transformOrigin: "top center" }}
              >
                <button
                  type='button'
                  className={styles.scrollButton}
                  aria-label='Scroll up'
                  onClick={() =>
                    optionsRef.current?.scrollBy({
                      top: -100,
                      behavior: "smooth",
                    })
                  }
                >
                  <ChevronUp size={15} />
                </button>

                <div className={styles.groupLabel}>Fruits</div>

                <div
                  className={styles.options}
                  ref={optionsRef}
                >
                  {items.map((item, index) => {
                    const isSelected = selected === item.value;
                    const isHighlighted = highlighted === index;

                    return (
                      <motion.button
                        key={item.value}
                        ref={(element) => {
                          itemRefs.current[index] = element;
                        }}
                        type='button'
                        role='option'
                        aria-selected={isSelected}
                        tabIndex={-1}
                        className={styles.option}
                        initial={
                          reduceMotion
                            ? { opacity: 0 }
                            : {
                                opacity: 0,
                                x: 8,
                                filter: "blur(4px)",
                              }
                        }
                        animate={
                          reduceMotion
                            ? { opacity: 1 }
                            : {
                                opacity: 1,
                                x: 0,
                                filter: "blur(0px)",
                              }
                        }
                        transition={{
                          duration: reduceMotion ? 0.12 : 0.3,
                          delay: reduceMotion ? 0 : index * 0.033,
                          ease: easeOut,
                        }}
                        onMouseEnter={() => setHighlighted(index)}
                        onFocus={() => setHighlighted(index)}
                        onClick={() => selectItem(item.value)}
                      >
                        {isHighlighted && (
                          <motion.span
                            className={styles.highlight}
                            layoutId='dropdown-05-highlight'
                            transition={
                              reduceMotion
                                ? { duration: 0 }
                                : {
                                    type: "spring",
                                    stiffness: 500,
                                    damping: 40,
                                  }
                            }
                          />
                        )}

                        <span className={styles.optionLabel}>{item.label}</span>

                        <span className={styles.indicator}>
                          <AnimatePresence initial={false}>
                            {isSelected && (
                              <motion.svg
                                key='check'
                                className={styles.check}
                                viewBox='0 0 16 16'
                                initial={reduceMotion ? { opacity: 0 } : { opacity: 1 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                              >
                                <motion.path
                                  d='M3.5 8.2 6.5 11.1 12.5 5'
                                  fill='none'
                                  stroke='currentColor'
                                  strokeWidth='1.8'
                                  strokeLinecap='round'
                                  strokeLinejoin='round'
                                  initial={{
                                    pathLength: reduceMotion ? 1 : 0,
                                  }}
                                  animate={{ pathLength: 1 }}
                                  exit={{
                                    pathLength: reduceMotion ? 1 : 0,
                                  }}
                                  transition={{
                                    duration: reduceMotion ? 0 : 0.3,
                                    ease: "easeOut",
                                  }}
                                />
                              </motion.svg>
                            )}
                          </AnimatePresence>
                        </span>
                      </motion.button>
                    );
                  })}
                </div>

                <button
                  type='button'
                  className={styles.scrollButton}
                  aria-label='Scroll down'
                  onClick={() =>
                    optionsRef.current?.scrollBy({
                      top: 100,
                      behavior: "smooth",
                    })
                  }
                >
                  <ChevronDown size={15} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </main>
  );
}
