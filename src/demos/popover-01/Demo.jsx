/* src/demos/popover-01/Demo.jsx */
"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import styles from "./Demo.module.css";

const sides = ["bottom", "top", "right", "left"];
const alignments = ["start", "center", "end"];

const oppositeSide = {
  bottom: "top",
  top: "bottom",
  right: "left",
  left: "right",
};

export default function Popover01() {
  const triggerRef = useRef(null);
  const popoverRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [side, setSide] = useState("bottom");
  const [align, setAlign] = useState("center");
  const [sideOffset, setSideOffset] = useState(10);
  const [alignOffset, setAlignOffset] = useState(0);
  const [position, setPosition] = useState(null);

  const closePopover = useCallback(() => {
    setOpen(false);
    setPosition(null);
  }, []);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    const popup = popoverRef.current;

    if (!trigger || !open) return;

    const triggerRect = trigger.getBoundingClientRect();
    const popupRect = popup?.getBoundingClientRect();

    const popupWidth = popupRect?.width || 320;
    const popupHeight = popupRect?.height || 300;
    const gap = Number(sideOffset);
    const offset = Number(alignOffset);
    const padding = 12;

    let actualSide = side;

    const space = {
      top: triggerRect.top,
      bottom: window.innerHeight - triggerRect.bottom,
      left: triggerRect.left,
      right: window.innerWidth - triggerRect.right,
    };

    const requiredSpace = {
      top: popupHeight + gap,
      bottom: popupHeight + gap,
      left: popupWidth + gap,
      right: popupWidth + gap,
    };

    if (space[actualSide] < requiredSpace[actualSide]) {
      const opposite = oppositeSide[actualSide];

      if (space[opposite] > space[actualSide]) {
        actualSide = opposite;
      }
    }

    let x = 0;
    let y = 0;

    if (actualSide === "bottom" || actualSide === "top") {
      if (align === "start") {
        x = triggerRect.left + offset;
      } else if (align === "end") {
        x = triggerRect.right - popupWidth + offset;
      } else {
        x = triggerRect.left + (triggerRect.width - popupWidth) / 2 + offset;
      }

      y = actualSide === "bottom" ? triggerRect.bottom + gap : triggerRect.top - popupHeight - gap;
    } else {
      if (align === "start") {
        y = triggerRect.top + offset;
      } else if (align === "end") {
        y = triggerRect.bottom - popupHeight + offset;
      } else {
        y = triggerRect.top + (triggerRect.height - popupHeight) / 2 + offset;
      }

      x = actualSide === "right" ? triggerRect.right + gap : triggerRect.left - popupWidth - gap;
    }

    x = Math.max(padding, Math.min(x, window.innerWidth - popupWidth - padding));

    y = Math.max(padding, Math.min(y, window.innerHeight - popupHeight - padding));

    const origins = {
      bottom: "top",
      top: "bottom",
      left: "right",
      right: "left",
    };

    setPosition({
      x,
      y,
      side: actualSide,
      origin: origins[actualSide],
    });
  }, [open, side, align, sideOffset, alignOffset]);

  useLayoutEffect(() => {
    if (!open) return;

    updatePosition();

    const frame = requestAnimationFrame(updatePosition);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event) => {
      if (triggerRef.current?.contains(event.target) || popoverRef.current?.contains(event.target)) {
        return;
      }

      closePopover();
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closePopover();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, closePopover]);

  const handleTriggerClick = () => {
    if (open) {
      closePopover();
    } else {
      setOpen(true);
    }
  };

  return (
    <main className={styles.demo}>
      <section className={styles.playground}>
        <div className={styles.heading}>
          <span className={styles.eyebrow}>INTERACTIVE COMPONENT</span>
          <h2>Popover</h2>
          <p>A popup anchored to a button.</p>
        </div>

        <div className={styles.triggerArea}>
          <button
            ref={triggerRef}
            type='button'
            className={`${styles.trigger} ${open ? styles.triggerActive : ""}`}
            aria-expanded={open}
            aria-haspopup='dialog'
            onClick={handleTriggerClick}
          >
            {open ? "Close popover" : "Open popover"}
            <span className={styles.triggerIcon}>{open ? "−" : "+"}</span>
          </button>
        </div>

        <div className={styles.controls}>
          <div className={styles.controlGroup}>
            <label>Side</label>
            <div className={styles.segmented}>
              {sides.map((item) => (
                <button
                  key={item}
                  type='button'
                  className={side === item ? styles.selected : ""}
                  onClick={() => setSide(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.controlGroup}>
            <label>Alignment</label>
            <div className={styles.segmented}>
              {alignments.map((item) => (
                <button
                  key={item}
                  type='button'
                  className={align === item ? styles.selected : ""}
                  onClick={() => setAlign(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.offsetControls}>
            <div className={styles.controlGroup}>
              <label htmlFor='side-offset'>Side offset</label>
              <input
                id='side-offset'
                type='number'
                min='0'
                max='80'
                value={sideOffset}
                onChange={(event) => setSideOffset(Number(event.target.value))}
              />
            </div>

            <div className={styles.controlGroup}>
              <label htmlFor='align-offset'>Align offset</label>
              <input
                id='align-offset'
                type='number'
                min='-80'
                max='80'
                value={alignOffset}
                onChange={(event) => setAlignOffset(Number(event.target.value))}
              />
            </div>
          </div>
        </div>

        <div className={styles.hint}>Try changing the placement and offsets while the popover is open.</div>
      </section>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && position && (
              <motion.div
                ref={popoverRef}
                role='dialog'
                aria-label='Dimensions'
                className={styles.popover}
                data-side={position.side}
                style={{
                  position: "fixed",
                  left: position.x,
                  top: position.y,
                  transformOrigin: position.origin,
                }}
                initial={{ opacity: 0, scale: 0.94, y: 5 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 3 }}
                transition={{
                  duration: 0.18,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <div className={styles.popoverHeader}>
                  <div>
                    <h3>Dimensions</h3>
                    <p>Set the dimensions for the layer.</p>
                  </div>
                  <button
                    type='button'
                    className={styles.closeButton}
                    aria-label='Close popover'
                    onClick={closePopover}
                  >
                    ×
                  </button>
                </div>

                <div className={styles.fields}>
                  <label className={styles.field}>
                    <span>Width</span>
                    <input defaultValue='100%' />
                  </label>

                  <label className={styles.field}>
                    <span>Max. width</span>
                    <input defaultValue='300px' />
                  </label>

                  <label className={styles.field}>
                    <span>Height</span>
                    <input defaultValue='25px' />
                  </label>

                  <label className={styles.field}>
                    <span>Max. height</span>
                    <input defaultValue='none' />
                  </label>
                </div>

                <div className={styles.popoverFooter}>
                  <span>Changes are for preview only</span>
                  <button
                    type='button'
                    onClick={closePopover}
                  >
                    Done
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </main>
  );
}
