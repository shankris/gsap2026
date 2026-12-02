/* src/demos/popover-02/Demo.jsx */
"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import styles from "./Demo.module.css";

const ITEMS = [
  {
    name: "Figma",
    icon: "/demos/popover-02/figma.png",
  },
  {
    name: "Canva",
    icon: "/demos/popover-02/canva.png",
  },
  {
    name: "Framer",
    icon: "/demos/popover-02/framer.png",
  },
  {
    name: "Gmail",
    icon: "/demos/popover-02/gmail.png",
  },
];

const SPRING = {
  type: "spring",
  stiffness: 220,
  damping: 14,
  mass: 0.5,
};

const STILL_SPRING = {
  ...SPRING,
  stiffness: 420,
  damping: 30,
};

function PluginItems({ onSelect, source = false }) {
  return (
    <div className={styles.items}>
      {ITEMS.map((item, index) => (
        <motion.button
          className={styles.item}
          type='button'
          key={item.name}
          onClick={() => onSelect(item.name)}
          initial={source ? { opacity: 0, y: 7 } : { opacity: 0, x: -5 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{
            ...SPRING,
            delay: source ? 0.03 + index * 0.022 : index * 0.035,
          }}
        >
          <img
            className={styles.itemIcon}
            src={item.icon}
            alt=''
            draggable='false'
          />
          <span>{item.name}</span>
        </motion.button>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Current version                                                            */
/* -------------------------------------------------------------------------- */

function CurrentPluginsMenu() {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (!wrapperRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleSelect = (name) => {
    console.log("Selected plugin:", name);
    setOpen(false);
  };

  return (
    <div
      className={styles.menuArea}
      ref={wrapperRef}
    >
      <motion.div
        className={styles.currentBody}
        animate={{
          width: open ? 190 : 170,
          height: open ? 190 : 48,
          borderRadius: open ? 4 : 8,
        }}
        transition={SPRING}
      >
        <button
          className={styles.currentTrigger}
          type='button'
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          <span>App uses 4 plugins</span>
        </button>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              className={styles.currentPanel}
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.16 }}
            >
              <PluginItems onSelect={handleSelect} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Source-based version                                                       */
/* -------------------------------------------------------------------------- */

function SourcePluginsMenu() {
  const [open, setOpen] = useState(false);
  const [sink, setSink] = useState(false);

  const wrapperRef = useRef(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      /*
       * Important:
       * The trigger and panel are both inside wrapperRef.
       * Clicking the trigger must not be treated as an outside click.
       * The trigger's onClick handler will handle opening/closing.
       */
      if (wrapperRef.current?.contains(event.target)) {
        return;
      }

      setOpen(false);
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const press = () => {
    /*
     * If already open, close immediately.
     * Do not run the opening animation or schedule another open.
     */
    if (open) {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      setSink(false);
      setOpen(false);
      return;
    }

    /*
     * Prevent multiple rapid clicks from scheduling multiple openings.
     */
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
    }

    setSink(true);

    timeoutRef.current = window.setTimeout(() => {
      setSink(false);
      setOpen(true);
      timeoutRef.current = null;
    }, 60);
  };

  const handleSelect = (name) => {
    console.log("Selected plugin:", name);

    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    setSink(false);
    setOpen(false);
  };

  return (
    <div
      className={styles.menuArea}
      ref={wrapperRef}
    >
      <motion.div
        className={styles.sourceBody}
        animate={{
          width: open ? 190 : 170,
          height: open ? 190 : 48,
          borderRadius: open ? 4 : 8,
          scale: sink ? 0.97 : 1,
        }}
        transition={STILL_SPRING}
      >
        <button
          className={styles.sourceTrigger}
          type='button'
          aria-expanded={open}
          onClick={press}
        >
          <span>App uses 4 plugins</span>
        </button>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              className={styles.sourcePanel}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12 }}
            >
              <PluginItems
                onSelect={handleSelect}
                source
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Demo                                                                       */
/* -------------------------------------------------------------------------- */

export default function Popover02() {
  return (
    <div className={styles.stage}>
      <section className={styles.version}>
        <p className={styles.versionLabel}>Version One</p>
        <CurrentPluginsMenu />
      </section>

      <section className={styles.version}>
        <p className={styles.versionLabel}>Version Two</p>
        <SourcePluginsMenu />
      </section>
    </div>
  );
}
