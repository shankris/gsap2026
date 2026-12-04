"use client";

// src/demos/popover-03/components/Popover.jsx

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import styles from "./Popover.module.css";
import { createPortal } from "react-dom";

const GAP = 10;
const MARGIN = 12;

const oppositeSide = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
};

export default function Popover({ trigger, children, side = "bottom", align = "start", onOpenChange, triggerClassName = "", contentClassName = "", triggerLabel = "Open popover" }) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState(null);

  const triggerRef = useRef(null);
  const popoverRef = useRef(null);
  const popoverId = useId();

  function changeOpen(nextOpen) {
    setOpen(nextOpen);
    onOpenChange?.(nextOpen);
  }

  useLayoutEffect(() => {
    if (!open || !triggerRef.current || !popoverRef.current) return;

    function updatePosition() {
      const triggerRect = triggerRef.current.getBoundingClientRect();
      const popoverRect = popoverRef.current.getBoundingClientRect();

      const width = popoverRect.width;
      const height = popoverRect.height;
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      const available = {
        top: triggerRect.top - MARGIN,
        bottom: viewportHeight - triggerRect.bottom - MARGIN,
        left: triggerRect.left - MARGIN,
        right: viewportWidth - triggerRect.right - MARGIN,
      };

      const required = {
        top: height + GAP,
        bottom: height + GAP,
        left: width + GAP,
        right: width + GAP,
      };

      let activeSide = side;

      if (available[activeSide] < required[activeSide]) {
        const opposite = oppositeSide[activeSide];

        if (available[opposite] >= required[opposite]) {
          activeSide = opposite;
        } else if (available[opposite] > available[activeSide]) {
          activeSide = opposite;
        }
      }

      let top = 0;
      let left = 0;

      if (activeSide === "top" || activeSide === "bottom") {
        top = activeSide === "bottom" ? triggerRect.bottom + GAP : triggerRect.top - height - GAP;

        if (align === "center") {
          left = triggerRect.left + (triggerRect.width - width) / 2;
        } else if (align === "end") {
          left = triggerRect.right - width;
        } else {
          left = triggerRect.left;
        }
      } else {
        left = activeSide === "right" ? triggerRect.right + GAP : triggerRect.left - width - GAP;

        if (align === "center") {
          top = triggerRect.top + (triggerRect.height - height) / 2;
        } else if (align === "end") {
          top = triggerRect.bottom - height;
        } else {
          top = triggerRect.top;
        }
      }

      left = Math.max(MARGIN, Math.min(left, viewportWidth - width - MARGIN));

      top = Math.max(MARGIN, Math.min(top, viewportHeight - height - MARGIN));

      setPosition({ top, left, side: activeSide });
    }

    updatePosition();

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, side, align]);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event) {
      if (!triggerRef.current?.contains(event.target) && !popoverRef.current?.contains(event.target)) {
        changeOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        changeOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type='button'
        aria-label={triggerLabel}
        className={`${styles.trigger} ${triggerClassName}`}
        aria-expanded={open}
        aria-haspopup='dialog'
        aria-controls={popoverId}
        onClick={() => changeOpen(!open)}
      >
        {trigger}
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={popoverRef}
            id={popoverId}
            role='dialog'
            className={`${styles.content} ${contentClassName}`}
            data-side={position?.side || side}
            style={{
              top: position?.top ?? 0,
              left: position?.left ?? 0,
              visibility: position ? "visible" : "hidden",
            }}
          >
            {children}
          </div>,
          document.body,
        )}
    </>
  );
}
