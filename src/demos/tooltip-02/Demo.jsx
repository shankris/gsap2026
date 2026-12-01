/* src/demos/tooltip-02/Demo.jsx */
"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import styles from "./Demo.module.css";

export default function Tooltip02({ followCursor = false, side = "top", sideOffset = 4, align = "center", alignOffset = 0 }) {
  const [visible, setVisible] = useState(false);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });

  const followsX = followCursor === true || followCursor === "x";
  const followsY = followCursor === true || followCursor === "y";
  const isFollowing = Boolean(followCursor);

  function updateCursor(event) {
    if (!isFollowing) return;

    setCursor({
      x: followsX ? event.clientX : 0,
      y: followsY ? event.clientY : 0,
    });
  }

  const positionStyle = isFollowing
    ? {
        position: "fixed",
        left: followsX ? cursor.x : "50%",
        top: followsY ? cursor.y : "50%",
      }
    : undefined;

  return (
    <div className={styles.demo}>
      <div className={styles.stage}>
        <button
          type='button'
          className={styles.trigger}
          onPointerEnter={(event) => {
            updateCursor(event);
            setVisible(true);
          }}
          onPointerMove={updateCursor}
          onPointerLeave={() => setVisible(false)}
          onFocus={() => setVisible(true)}
          onBlur={() => setVisible(false)}
          aria-describedby={visible ? "tooltip-02-content" : undefined}
        >
          Hover
        </button>

        <AnimatePresence>
          {visible && (
            <div
              className={styles.positioner}
              data-side={side}
              data-align={align}
              data-follow={isFollowing}
              style={{
                ...positionStyle,
                "--side-offset": `${sideOffset}px`,
                "--align-offset": `${alignOffset}px`,
              }}
            >
              <motion.div
                id='tooltip-02-content'
                role='tooltip'
                className={styles.tooltip}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
              >
                <span>Add to library</span>
                <span className={styles.arrow} />
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
