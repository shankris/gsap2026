"use client";

// src/demos/context-02/components/ContextMenu.jsx

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./ContextMenu.module.css";

const ITEM_HEIGHT = 32;
const SEPARATOR_HEIGHT = 9;
const PADDING = 12;
const MARGIN = 8;

function getMenuHeight(items) {
  return PADDING + items.reduce((height, item) => height + (item.type === "separator" ? SEPARATOR_HEIGHT : ITEM_HEIGHT), 0) + 2;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

export default function ContextMenu({ items = [], children, onSelect, label = "Context menu", width = 224, disabled = false, className = "" }) {
  const [menu, setMenu] = useState(null);
  const [active, setActive] = useState(-1);

  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const itemRefs = useRef([]);
  const longPressTimer = useRef(null);
  const longPressOrigin = useRef(null);
  const pressedItem = useRef(-1);
  const swallowClick = useRef(false);

  const id = useId();

  const availableItems = items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => item.type !== "separator" && !item.disabled)
    .map(({ index }) => index);

  function close(restoreFocus = false) {
    setMenu(null);
    setActive(-1);
    pressedItem.current = -1;

    if (restoreFocus) {
      requestAnimationFrame(() => {
        triggerRef.current?.focus({ preventScroll: true });
      });
    }
  }

  function openAt(x, y, keyboard = false) {
    if (disabled || items.length === 0) return;

    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = window.innerHeight;

    const actualWidth = Math.min(width, viewportWidth - MARGIN * 2);
    const measuredHeight = getMenuHeight(items);
    const maxHeight = Math.max(ITEM_HEIGHT + PADDING, viewportHeight - MARGIN * 2);
    const actualHeight = Math.min(measuredHeight, maxHeight);

    const left = x + actualWidth + MARGIN <= viewportWidth ? x : x - actualWidth;

    const top = y + actualHeight + MARGIN <= viewportHeight ? y : y - actualHeight;

    const finalLeft = clamp(left, MARGIN, viewportWidth - actualWidth - MARGIN);

    const finalTop = clamp(top, MARGIN, viewportHeight - actualHeight - MARGIN);

    setMenu({
      left: finalLeft,
      top: finalTop,
      width: actualWidth,
      maxHeight,
      transformOrigin: `${clamp(x - finalLeft, 0, actualWidth)}px ${clamp(y - finalTop, 0, actualHeight)}px`,
    });

    setActive(keyboard ? (availableItems[0] ?? -1) : -1);
  }

  function openFromKeyboard(element) {
    const rect = element.getBoundingClientRect();

    openAt(Math.round(rect.left + 14), Math.round(rect.top + 14), true);
  }

  function choose(index) {
    const item = items[index];

    if (!item || item.type === "separator" || item.disabled) return;

    close(true);
    item.onSelect?.(item.id);
    onSelect?.(item.id);
  }

  function moveActive(direction) {
    if (availableItems.length === 0) return;

    const current = availableItems.indexOf(active);

    const next = current === -1 ? (direction > 0 ? 0 : availableItems.length - 1) : (current + direction + availableItems.length) % availableItems.length;

    setActive(availableItems[next]);
  }

  function setActiveEdge(edge) {
    if (availableItems.length === 0) return;

    setActive(edge === "first" ? availableItems[0] : availableItems[availableItems.length - 1]);
  }

  function clearLongPress() {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
    }

    longPressTimer.current = null;
    longPressOrigin.current = null;
  }

  // Focus the active menu item.
  useEffect(() => {
    if (!menu) return;

    const target = active >= 0 ? itemRefs.current[active] : menuRef.current;

    target?.focus({ preventScroll: true });
    target?.scrollIntoView?.({ block: "nearest" });
  }, [menu, active]);

  // Dismiss on outside interaction, scrolling, resizing, or window blur.
  useEffect(() => {
    if (!menu) return;

    function handlePointerDown(event) {
      if (menuRef.current?.contains(event.target)) return;

      if (event.button === 2 && triggerRef.current?.contains(event.target)) {
        return;
      }

      close(false);
    }

    function handleScroll(event) {
      if (menuRef.current?.contains(event.target)) return;
      close(false);
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        close(true);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("scroll", handleScroll, true);
    document.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("resize", close);
    window.addEventListener("blur", close);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("scroll", handleScroll, true);
      document.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("blur", close);
    };
  }, [menu]);

  // Clear timers when the component unmounts.
  useEffect(() => {
    return () => clearLongPress();
  }, []);

  function handleTriggerKeyDown(event) {
    if (disabled || menu) return;

    const shouldOpen = event.key === "ContextMenu" || (event.shiftKey && event.key === "F10") || (event.key === "Enter" && event.target === event.currentTarget);

    if (!shouldOpen) return;

    event.preventDefault();
    openFromKeyboard(event.currentTarget);
  }

  function handleMenuKeyDown(event) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      moveActive(event.key === "ArrowDown" ? 1 : -1);
    }

    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      setActiveEdge(event.key === "Home" ? "first" : "last");
    }

    if (event.key === "Tab") {
      event.preventDefault();
      close(true);
    }
  }

  function handlePointerDown(event) {
    if (disabled || event.pointerType === "mouse") return;

    const x = event.clientX;
    const y = event.clientY;

    longPressOrigin.current = { x, y };

    longPressTimer.current = setTimeout(() => {
      swallowClick.current = true;
      navigator.vibrate?.(10);
      openAt(x, y);
      clearLongPress();
    }, 460);
  }

  function handlePointerMove(event) {
    if (!longPressOrigin.current || !longPressTimer.current) return;

    const distance = Math.hypot(event.clientX - longPressOrigin.current.x, event.clientY - longPressOrigin.current.y);

    if (distance > 8) clearLongPress();
  }

  function handleTriggerClick(event) {
    if (!swallowClick.current) return;

    swallowClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <>
      <div
        ref={triggerRef}
        className={`${styles.trigger} ${className}`}
        tabIndex={disabled ? -1 : 0}
        role='group'
        aria-haspopup='menu'
        aria-expanded={Boolean(menu)}
        aria-controls={menu ? `${id}-menu` : undefined}
        onContextMenu={(event) => {
          if (disabled) return;

          event.preventDefault();
          event.stopPropagation();
          clearLongPress();
          openAt(event.clientX, event.clientY);
        }}
        onKeyDown={handleTriggerKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={clearLongPress}
        onPointerCancel={clearLongPress}
        onPointerLeave={clearLongPress}
        onClick={handleTriggerClick}
      >
        {children}
        <span className={styles.srOnly}>Right-click or press Shift and F10 for options.</span>
      </div>

      {menu &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            id={`${id}-menu`}
            role='menu'
            aria-label={label}
            tabIndex={-1}
            className={styles.menu}
            onKeyDown={handleMenuKeyDown}
            onContextMenu={(event) => event.preventDefault()}
            style={{
              position: "fixed",
              left: menu.left,
              top: menu.top,
              width: menu.width,
              maxHeight: menu.maxHeight,
              transformOrigin: menu.transformOrigin,
            }}
          >
            {items.map((item, index) => {
              if (item.type === "separator") {
                return (
                  <div
                    key={item.id}
                    className={styles.separator}
                    role='separator'
                  />
                );
              }

              return (
                <button
                  key={item.id}
                  ref={(node) => {
                    itemRefs.current[index] = node;
                  }}
                  type='button'
                  role='menuitem'
                  tabIndex={-1}
                  aria-disabled={item.disabled || undefined}
                  className={`${styles.menuItem} ${active === index ? styles.active : ""} ${item.disabled ? styles.disabled : ""}`}
                  onPointerMove={() => {
                    if (!item.disabled) setActive(index);
                  }}
                  onPointerDown={() => {
                    pressedItem.current = index;
                  }}
                  onClick={(event) => {
                    if (event.detail !== 0 && pressedItem.current !== index) {
                      return;
                    }

                    pressedItem.current = -1;
                    choose(index);
                  }}
                >
                  {item.icon && (
                    <span
                      className={styles.itemIcon}
                      aria-hidden='true'
                    >
                      {item.icon}
                    </span>
                  )}

                  <span className={styles.itemLabel}>{item.label}</span>

                  {item.shortcut && <span className={styles.shortcut}>{item.shortcut}</span>}
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </>
  );
}
