/* src/demos/popover-02/Demo.jsx */
"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import styles from "./Demo.module.css";

const LIQUID = {
  type: "spring",
  stiffness: 220,
  damping: 14,
  mass: 0.5,
};

const LIQUID_STILL = {
  ...LIQUID,
  stiffness: 420,
  damping: 30,
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const ITEMS = [
  { icon: "/icons/plugins/figma.svg", label: "Figma" },
  { icon: "/icons/plugins/canva.svg", label: "Canva" },
  { icon: "/icons/plugins/framer.svg", label: "Framer" },
  { icon: "/icons/plugins/gmail.svg", label: "Gmail" },
];

const CRT_CORNER = 16;
const CRT_MAX = 40;

export function PluginsMenu({ corner = CRT_CORNER, label = "4 plugins", onSelect } = {}) {
  const [open, setOpen] = useState(false);
  const [sink, setSink] = useState(false);
  const [sayW, setSayW] = useState(58);

  const panel = useRef(null);
  const say = useRef(null);
  const beat = useRef(null);

  // Measure the label and measure again after the web font loads.
  useLayoutEffect(() => {
    const element = say.current;
    if (!element) return;

    let live = true;

    const measure = () => {
      if (live) {
        setSayW(element.offsetWidth + 1);
      }
    };

    measure();

    document.fonts?.ready.then(measure).catch(() => {});

    return () => {
      live = false;
    };
  }, [label]);

  useEffect(() => {
    return () => {
      window.clearTimeout(beat.current);
    };
  }, []);

  // Close when the pointer lands outside the visible menu panel.
  useEffect(() => {
    if (!open) return;

    const away = (event) => {
      if (!event.isTrusted) return;

      const box = panel.current?.querySelector("[data-menu-panel]")?.getBoundingClientRect();

      const on = !!box && event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;

      if (!on) {
        setOpen(false);
      }
    };

    const escape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", escape);

    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const press = () => {
    setSink(true);

    window.clearTimeout(beat.current);

    // Start the expansion 60ms into the 120ms press.
    beat.current = window.setTimeout(() => {
      setSink(false);
      setOpen(true);
    }, 60);
  };

  // 12px left + 24px icon + 8px gap + label + 16px right.
  const pillW = 12 + 24 + 8 + sayW + 16;

  const numericCorner = Number.isFinite(Number(corner)) ? Number(corner) : CRT_CORNER;

  const panelR = clamp(numericCorner, 0, CRT_MAX);
  const shutR = Math.min(24, panelR * (24 / CRT_CORNER));
  const rowR = Math.min(20, Math.max(0, panelR * (10 / CRT_CORNER)));

  const stageStyle = {
    "--pill-w": `${pillW}px`,
    "--crt-r": `${panelR}px`,
    "--crt-shut-r": `${shutR.toFixed(2)}px`,
    "--crt-row-r": `${rowR.toFixed(2)}px`,
  };

  return (
    <div
      ref={panel}
      className={styles.stage}
      data-open={open || undefined}
      data-sink={sink || undefined}
      style={stageStyle}
    >
      {/* The single opaque shape that morphs into the menu. */}
      <div
        className={styles.blobs}
        aria-hidden='true'
      >
        <motion.div
          className={styles.body}
          initial={false}
          animate={{
            width: open ? 212 : pillW,
            height: open ? 190 : 48,
            borderRadius: open ? panelR : shutR,
          }}
          transition={LIQUID_STILL}
        />
      </div>

      {/* Unfiltered content layer, above the animated shape. */}
      <button
        type='button'
        className={styles.pill}
        onClick={(event) => {
          event.stopPropagation();
          press();
        }}
        aria-expanded={open}
        aria-haspopup='true'
      >
        <span
          className={styles.glyph}
          aria-hidden='true'
        >
          <img
            src='/icons/plugins/more-horizontal.svg'
            alt=''
            width={24}
            height={24}
            draggable='false'
          />
        </span>

        <span
          className={styles.say}
          style={{ width: sayW || undefined }}
        >
          <span ref={say}>{label}</span>
        </span>
      </button>

      <div
        className={styles.panel}
        data-menu-panel
      >
        <ul className={styles.menu}>
          {ITEMS.map((item, index) => (
            <li
              className={styles.item}
              key={item.label}
              style={{
                transitionDelay: open ? `${30 + index * 22}ms` : "0ms",
              }}
            >
              <button
                type='button'
                tabIndex={open ? 0 : -1}
                onClick={(event) => {
                  event.stopPropagation();
                  onSelect?.(item.label);
                  setOpen(false);
                }}
              >
                <img
                  src={item.icon}
                  alt=''
                  width={16}
                  height={16}
                  draggable='false'
                />
                <span>{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default PluginsMenu;
