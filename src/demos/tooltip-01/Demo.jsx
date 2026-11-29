/* src/demos/tooltip-01/Demo.jsx */
"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";
import { Bold, Italic, Underline, Strikethrough, Link } from "lucide-react";
import tools from "./data.json";
import styles from "./Demo.module.css";

const iconMap = {
  bold: Bold,
  italic: Italic,
  underline: Underline,
  strikethrough: Strikethrough,
  link: Link,
};

const sides = ["top", "bottom", "left", "right"];
const alignments = ["start", "center", "end"];

export default function Tooltip01() {
  const toolbarRef = useRef(null);
  const triggerRefs = useRef({});
  const openTimer = useRef(null);
  const closeTimer = useRef(null);

  const [activeTool, setActiveTool] = useState(null);
  const [position, setPosition] = useState(null);
  const [side, setSide] = useState("top");
  const [align, setAlign] = useState("center");
  const [sideOffset, setSideOffset] = useState(10);
  const [alignOffset, setAlignOffset] = useState(0);
  const [openDelay, setOpenDelay] = useState(0);
  const [closeDelay, setCloseDelay] = useState(300);

  const clearTimers = useCallback(() => {
    clearTimeout(openTimer.current);
    clearTimeout(closeTimer.current);
  }, []);

  const closeTooltip = useCallback(() => {
    clearTimeout(openTimer.current);
    clearTimeout(closeTimer.current);
    setActiveTool(null);
  }, []);

  const showTooltip = useCallback(
    (tool) => {
      clearTimeout(closeTimer.current);
      clearTimeout(openTimer.current);

      openTimer.current = setTimeout(
        () => {
          setActiveTool(tool);
        },
        Math.max(0, openDelay),
      );
    },
    [openDelay],
  );

  const scheduleClose = useCallback(() => {
    clearTimeout(openTimer.current);
    clearTimeout(closeTimer.current);

    closeTimer.current = setTimeout(
      () => {
        setActiveTool(null);
      },
      Math.max(0, closeDelay),
    );
  }, [closeDelay]);

  const updatePosition = useCallback(() => {
    if (!activeTool) return;

    const trigger = triggerRefs.current[activeTool.id];
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const tooltipWidth = 130;
    const tooltipHeight = 34;
    const gap = Number(sideOffset);
    const offset = Number(alignOffset);
    const padding = 8;

    let actualSide = side;

    const space = {
      top: rect.top,
      bottom: window.innerHeight - rect.bottom,
      left: rect.left,
      right: window.innerWidth - rect.right,
    };

    const required = {
      top: tooltipHeight + gap,
      bottom: tooltipHeight + gap,
      left: tooltipWidth + gap,
      right: tooltipWidth + gap,
    };

    const opposite = {
      top: "bottom",
      bottom: "top",
      left: "right",
      right: "left",
    };

    if (space[actualSide] < required[actualSide]) {
      const other = opposite[actualSide];

      if (space[other] > space[actualSide]) {
        actualSide = other;
      }
    }

    let x;
    let y;

    if (actualSide === "top" || actualSide === "bottom") {
      if (align === "start") {
        x = rect.left + offset;
      } else if (align === "end") {
        x = rect.right - tooltipWidth + offset;
      } else {
        x = rect.left + (rect.width - tooltipWidth) / 2 + offset;
      }

      y = actualSide === "top" ? rect.top - tooltipHeight - gap : rect.bottom + gap;
    } else {
      if (align === "start") {
        y = rect.top + offset;
      } else if (align === "end") {
        y = rect.bottom - tooltipHeight + offset;
      } else {
        y = rect.top + (rect.height - tooltipHeight) / 2 + offset;
      }

      x = actualSide === "left" ? rect.left - tooltipWidth - gap : rect.right + gap;
    }

    x = Math.max(padding, Math.min(x, window.innerWidth - tooltipWidth - padding));

    y = Math.max(padding, Math.min(y, window.innerHeight - tooltipHeight - padding));

    setPosition({
      x,
      y,
      side: actualSide,
    });
  }, [activeTool, side, align, sideOffset, alignOffset]);

  useLayoutEffect(() => {
    if (!activeTool) {
      setPosition(null);
      return;
    }

    updatePosition();

    const frame = requestAnimationFrame(updatePosition);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [activeTool, updatePosition]);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const handleKeyDown = (event, tool) => {
    if (event.key === "Escape") {
      closeTooltip();
      event.currentTarget.blur();
      return;
    }

    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      const currentIndex = tools.findIndex((item) => item.id === tool.id);
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const nextIndex = (currentIndex + direction + tools.length) % tools.length;
      const nextTool = tools[nextIndex];

      triggerRefs.current[nextTool.id]?.focus();
    }
  };

  return (
    <main className={styles.demo}>
      <section className={styles.playground}>
        <div className={styles.heading}>
          <span className={styles.eyebrow}>INTERACTIVE COMPONENT</span>
          <h2>Shared Tooltips</h2>
          <p>Move between the tools to see one tooltip follow.</p>
        </div>

        <div
          className={styles.toolbar}
          ref={toolbarRef}
        >
          {tools.map((tool) => {
            const Icon = iconMap[tool.id];
            const isActive = activeTool?.id === tool.id;

            return (
              <button
                key={tool.id}
                ref={(node) => {
                  triggerRefs.current[tool.id] = node;
                }}
                type='button'
                className={`${styles.toolButton} ${isActive ? styles.toolActive : ""}`}
                aria-label={tool.label}
                aria-describedby={isActive ? "shared-tooltip" : undefined}
                onMouseEnter={() => showTooltip(tool)}
                onMouseLeave={scheduleClose}
                onFocus={() => showTooltip(tool)}
                onBlur={scheduleClose}
                onKeyDown={(event) => handleKeyDown(event, tool)}
              >
                <Icon
                  size={18}
                  strokeWidth={2}
                />
              </button>
            );
          })}
        </div>

        <div className={styles.settings}>
          <div className={styles.settingsHeading}>
            <span>POSITIONING</span>
            <span className={styles.settingsHint}>Customize the tooltip</span>
          </div>

          <div className={styles.settingsGrid}>
            <label className={styles.setting}>
              <span>Side</span>
              <select
                value={side}
                onChange={(event) => setSide(event.target.value)}
              >
                {sides.map((item) => (
                  <option
                    key={item}
                    value={item}
                  >
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.setting}>
              <span>Alignment</span>
              <select
                value={align}
                onChange={(event) => setAlign(event.target.value)}
              >
                {alignments.map((item) => (
                  <option
                    key={item}
                    value={item}
                  >
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.setting}>
              <span>Side offset</span>
              <input
                type='number'
                min='0'
                max='60'
                value={sideOffset}
                onChange={(event) => setSideOffset(Number(event.target.value))}
              />
            </label>

            <label className={styles.setting}>
              <span>Align offset</span>
              <input
                type='number'
                min='-60'
                max='60'
                value={alignOffset}
                onChange={(event) => setAlignOffset(Number(event.target.value))}
              />
            </label>
          </div>

          <div className={styles.settingsHeading}>
            <span>BEHAVIOR</span>
            <span className={styles.settingsHint}>Timing in milliseconds</span>
          </div>

          <div className={styles.settingsGrid}>
            <label className={styles.setting}>
              <span>Open delay</span>
              <input
                type='number'
                min='0'
                max='1500'
                step='50'
                value={openDelay}
                onChange={(event) => setOpenDelay(Number(event.target.value))}
              />
            </label>

            <label className={styles.setting}>
              <span>Close delay</span>
              <input
                type='number'
                min='0'
                max='1500'
                step='50'
                value={closeDelay}
                onChange={(event) => setCloseDelay(Number(event.target.value))}
              />
            </label>
          </div>
        </div>

        <p className={styles.hint}>Hover, focus, or use the arrow keys to move between toolbar buttons.</p>
      </section>

      {typeof document !== "undefined" &&
        createPortal(
          <div className={styles.tooltipLayer}>
            {activeTool && position && (
              <motion.div
                id='shared-tooltip'
                role='tooltip'
                className={styles.tooltip}
                data-side={position.side}
                initial={false}
                animate={{
                  left: position.x,
                  top: position.y,
                  opacity: 1,
                  scale: 1,
                }}
                transition={{
                  left: {
                    type: "spring",
                    stiffness: 420,
                    damping: 32,
                  },
                  top: {
                    type: "spring",
                    stiffness: 420,
                    damping: 32,
                  },
                  opacity: {
                    duration: 0.12,
                  },
                  scale: {
                    type: "spring",
                    stiffness: 500,
                    damping: 30,
                  },
                }}
              >
                <span>{activeTool.label}</span>
                <span className={styles.shortcut}>{activeTool.shortcut}</span>
                <span className={styles.arrow} />
              </motion.div>
            )}
          </div>,
          document.body,
        )}
    </main>
  );
}
