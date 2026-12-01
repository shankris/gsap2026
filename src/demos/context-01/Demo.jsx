/* src/demos/context-01/Demo.jsx */
"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, ChevronRight } from "lucide-react";
import styles from "./Demo.module.css";

function MenuRow({ children, index, total = 11, className }) {
  const delay = index * (0.033 * Math.sqrt(10 / total));

  return (
    <motion.div
      className={className}
      initial={{
        opacity: 0,
        x: 8,
        filter: "blur(4px)",
      }}
      animate={{
        opacity: 1,
        x: 0,
        filter: "blur(0px)",
      }}
      transition={{
        duration: 0.3,
        delay,
        ease: [0.215, 0.61, 0.355, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

function MenuItem({ children, shortcut, disabled = false, destructive = false, onClick, submenu = false, active = false }) {
  return (
    <button
      type='button'
      role='menuitem'
      disabled={disabled}
      className={[styles.menuItem, disabled ? styles.disabled : "", destructive ? styles.destructive : "", active ? styles.itemActive : ""].join(" ")}
      onClick={onClick}
    >
      <span>{children}</span>
      {shortcut && <span className={styles.shortcut}>{shortcut}</span>}
      {submenu && (
        <ChevronRight
          size={15}
          className={styles.submenuArrow}
        />
      )}
    </button>
  );
}

function CheckItem({ children, checked, onChange, animation = "draw" }) {
  return (
    <button
      type='button'
      role='menuitemcheckbox'
      aria-checked={checked}
      className={styles.checkItem}
      onClick={onChange}
    >
      <span>{children}</span>
      <span className={styles.indicator}>
        <AnimatePresence>
          {checked && (
            <motion.span
              className={`${styles.checkIcon} ${animation === "pop" ? styles.checkPop : styles.checkDraw}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Check
                size={14}
                strokeWidth={2.2}
              />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </button>
  );
}

function RadioItem({ children, checked, onChange }) {
  return (
    <button
      type='button'
      role='menuitemradio'
      aria-checked={checked}
      className={styles.checkItem}
      onClick={onChange}
    >
      <span>{children}</span>
      <span className={styles.indicator}>{checked && <span className={styles.radioDot} />}</span>
    </button>
  );
}

export default function Context01({ checkAnimation = "draw" }) {
  const rootRef = useRef(null);
  const menuRef = useRef(null);
  const longPressTimer = useRef(null);
  const [menu, setMenu] = useState(null);
  const [submenuOpen, setSubmenuOpen] = useState(false);
  const [showBookmarks, setShowBookmarks] = useState(true);
  const [showFullUrls, setShowFullUrls] = useState(false);
  const [person, setPerson] = useState("pedro");

  function openMenu(x, y) {
    const menuWidth = 192;
    const menuHeight = 350;
    const padding = 12;

    setMenu({
      x: Math.min(x, window.innerWidth - menuWidth - padding),
      y: Math.min(y, window.innerHeight - menuHeight - padding),
    });
    setSubmenuOpen(false);
  }

  function closeMenu() {
    setMenu(null);
    setSubmenuOpen(false);
  }

  useEffect(() => {
    if (!menu) return;

    function handlePointerDown(event) {
      if (!menuRef.current?.contains(event.target)) {
        closeMenu();
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        closeMenu();
      }
    }

    function handleScroll() {
      closeMenu();
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleScroll, true);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [menu]);

  function handleContextMenu(event) {
    event.preventDefault();
    openMenu(event.clientX, event.clientY);
  }

  function handleTouchStart(event) {
    const touch = event.touches[0];

    longPressTimer.current = window.setTimeout(() => {
      openMenu(touch.clientX, touch.clientY);
    }, 550);
  }

  function clearLongPress() {
    window.clearTimeout(longPressTimer.current);
  }

  return (
    <div
      className={styles.demo}
      ref={rootRef}
    >
      <div
        className={styles.trigger}
        onContextMenu={handleContextMenu}
        onTouchStart={handleTouchStart}
        onTouchEnd={clearLongPress}
        onTouchMove={clearLongPress}
        onTouchCancel={clearLongPress}
      >
        <span className={styles.desktopHint}>Right click here</span>
        <span className={styles.touchHint}>Long press here</span>
      </div>

      <AnimatePresence>
        {menu && (
          <motion.div
            ref={menuRef}
            className={styles.menu}
            style={{ left: menu.x, top: menu.y }}
            role='menu'
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{
              duration: 0.22,
              ease: [0.215, 0.61, 0.355, 1],
            }}
          >
            <div className={styles.menuGroup}>
              <MenuRow index={0}>
                <MenuItem shortcut='⌘['>Back</MenuItem>
              </MenuRow>
              <MenuItem
                shortcut='⌘]'
                disabled
              >
                Forward
              </MenuItem>
              <MenuItem shortcut='⌘R'>Reload</MenuItem>

              <div
                className={styles.submenuWrap}
                onMouseEnter={() => setSubmenuOpen(true)}
                onMouseLeave={() => setSubmenuOpen(false)}
              >
                <MenuItem
                  submenu
                  active={submenuOpen}
                  onClick={() => setSubmenuOpen((value) => !value)}
                >
                  More Tools
                </MenuItem>

                <AnimatePresence>
                  {submenuOpen && (
                    <motion.div
                      className={styles.submenu}
                      role='menu'
                      initial={{ opacity: 0, scale: 0.96, x: -4 }}
                      animate={{ opacity: 1, scale: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.96, x: -4 }}
                      transition={{ duration: 0.13 }}
                    >
                      <div className={styles.menuGroup}>
                        <MenuItem>Save Page...</MenuItem>
                        <MenuItem>Create Shortcut...</MenuItem>
                        <MenuItem>Name Window...</MenuItem>
                      </div>

                      <div className={styles.separator} />

                      <div className={styles.menuGroup}>
                        <MenuItem>Developer Tools</MenuItem>
                      </div>

                      <div className={styles.separator} />

                      <div className={styles.menuGroup}>
                        <MenuItem destructive>Delete</MenuItem>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className={styles.separator} />

            <div className={styles.menuGroup}>
              <CheckItem
                checked={showBookmarks}
                animation={checkAnimation}
                onChange={() => setShowBookmarks((value) => !value)}
              >
                Show Bookmarks
              </CheckItem>

              <CheckItem
                checked={showFullUrls}
                animation={checkAnimation}
                onChange={() => setShowFullUrls((value) => !value)}
              >
                Show Full URLs
              </CheckItem>
            </div>

            <div className={styles.separator} />

            <div className={styles.menuGroup}>
              <div className={styles.menuLabel}>People</div>
              <RadioItem
                checked={person === "pedro"}
                onChange={() => setPerson("pedro")}
              >
                Pedro Duarte
              </RadioItem>
              <RadioItem
                checked={person === "colm"}
                onChange={() => setPerson("colm")}
              >
                Colm Tuite
              </RadioItem>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
