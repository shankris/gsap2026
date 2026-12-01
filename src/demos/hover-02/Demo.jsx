/* src/demos/hover-02/Demo.jsx */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { UserRound, MapPin, BriefcaseBusiness } from "lucide-react";
import styles from "./Demo.module.css";

const CARD_WIDTH = 280;
const CARD_HEIGHT = 190;
const VIEWPORT_PADDING = 12;
const AVATAR_URL = "https://randomuser.me/api/portraits/men/32.jpg";

export default function Hover02({ followCursor = false, side = "bottom", sideOffset = 8, align = "center", alignOffset = 0 }) {
  const triggerRef = useRef(null);
  const openTimer = useRef(null);
  const closeTimer = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const getPosition = useCallback(
    (clientX, clientY) => {
      const trigger = triggerRef.current;
      if (!trigger) return;

      const rect = trigger.getBoundingClientRect();

      let x;
      let y;

      if (side === "top" || side === "bottom") {
        x = align === "start" ? rect.left + alignOffset : align === "end" ? rect.right - CARD_WIDTH + alignOffset : rect.left + (rect.width - CARD_WIDTH) / 2 + alignOffset;

        y = side === "top" ? rect.top - CARD_HEIGHT - sideOffset : rect.bottom + sideOffset;
      } else {
        x = side === "left" ? rect.left - CARD_WIDTH - sideOffset : rect.right + sideOffset;

        y = align === "start" ? rect.top + alignOffset : align === "end" ? rect.bottom - CARD_HEIGHT + alignOffset : rect.top + (rect.height - CARD_HEIGHT) / 2 + alignOffset;
      }

      if (followCursor === true || followCursor === "x") {
        x = clientX + 14;
      }

      if (followCursor === true || followCursor === "y") {
        y = clientY + 18;
      }

      x = Math.max(VIEWPORT_PADDING, Math.min(x, window.innerWidth - CARD_WIDTH - VIEWPORT_PADDING));

      y = Math.max(VIEWPORT_PADDING, Math.min(y, window.innerHeight - CARD_HEIGHT - VIEWPORT_PADDING));

      setPosition({ x, y });
    },
    [align, alignOffset, followCursor, side, sideOffset],
  );

  const handlePointerEnter = (event) => {
    clearTimeout(closeTimer.current);
    getPosition(event.clientX, event.clientY);

    openTimer.current = setTimeout(() => {
      setIsOpen(true);
    }, 10);
  };

  const handlePointerMove = (event) => {
    if (followCursor) {
      getPosition(event.clientX, event.clientY);
    }
  };

  const handlePointerLeave = () => {
    clearTimeout(openTimer.current);

    closeTimer.current = setTimeout(() => {
      setIsOpen(false);
    }, 100);
  };

  useEffect(() => {
    return () => {
      clearTimeout(openTimer.current);
      clearTimeout(closeTimer.current);
    };
  }, []);

  return (
    <div className={styles.demo}>
      <button
        ref={triggerRef}
        type='button'
        className={styles.trigger}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <span className={styles.avatar}>
          <img
            src={AVATAR_URL}
            alt='Alex Morgan'
          />
        </span>

        <span className={styles.triggerInfo}>
          <span className={styles.triggerName}>
            Alex <span className={styles.lastName}>MORGAN</span>
          </span>
          <span className={styles.triggerRole}>Senior Product Designer</span>
        </span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className={styles.card}
            style={{
              left: position.x,
              top: position.y,
            }}
            onPointerEnter={() => clearTimeout(closeTimer.current)}
            onPointerLeave={handlePointerLeave}
            initial={{ opacity: 0, scale: 0.95, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 4 }}
            transition={{
              duration: 0.18,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <div className={styles.cardHeader}>
              <img
                className={styles.cardAvatar}
                src={AVATAR_URL}
                alt='Alex Morgan'
              />

              <div className={styles.cardIdentity}>
                <div className={styles.cardName}>
                  Alex <span className={styles.lastName}>MORGAN</span>
                </div>
                <div className={styles.cardRole}>Senior Product Designer</div>
              </div>

              <span
                className={styles.online}
                title='Online'
              />
            </div>

            <p className={styles.bio}>Designing thoughtful digital experiences and turning complex problems into simple, intuitive products.</p>

            <div className={styles.details}>
              <div className={styles.detail}>
                <BriefcaseBusiness size={14} />
                <span>Design Team · Acme Inc.</span>
              </div>

              <div className={styles.detail}>
                <MapPin size={14} />
                <span>San Francisco, CA</span>
              </div>
            </div>

            <div className={styles.cardFooter}>
              <span>alex.morgan@example.com</span>
              <span className={styles.memberSince}>Joined 3y ago</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
