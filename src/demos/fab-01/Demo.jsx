"use client";

// src/demos/fab-01/Demo.jsx

import { useState } from "react";
import { Settings, ChevronRight } from "lucide-react";
import styles from "./Demo.module.css";

export default function Fab01() {
  const [open, setOpen] = useState(false);
  const [submenu, setSubmenu] = useState(null);

  // Set this to a positive number to preview the error state.
  const errorCount = 0;
  const hasError = errorCount > 0;

  const menuItems = [
    {
      label: "Issues",
      badge: errorCount > 0 ? errorCount : null,
    },
    {
      label: "Route",
      right: "Static",
    },
    {
      label: "Try Turbopack",
      submenu: ["Docs", "Benchmarks"],
      icon: <ChevronRight size={16} />,
    },
    {
      label: "Route Info",
      submenu: ["Params", "Headers"],
      icon: <ChevronRight size={16} />,
    },
    {
      label: "Preferences",
      icon: <Settings size={16} />,
    },
  ];

  function toggleMenu() {
    setOpen((current) => !current);
    setSubmenu(null);
  }

  function handleMenuItemClick(item) {
    if (item.submenu) {
      setSubmenu(item.label);
      return;
    }

    setOpen(false);
    setSubmenu(null);
  }

  const activeSubmenu = menuItems.find((item) => item.label === submenu);

  return (
    <div className={styles.wrapper}>
      <button
        type='button'
        className={`${styles.floatingButton} ${hasError ? styles.error : ""}`}
        onClick={toggleMenu}
        aria-label='Open Dev Tools'
        aria-expanded={open}
      >
        <span className={styles.buttonLabel}>N</span>

        {hasError && <span className={styles.dot} />}
      </button>

      {open && (
        <div className={styles.menu}>
          {menuItems.map((item) => (
            <button
              type='button'
              key={item.label}
              className={styles.menuItem}
              onClick={() => handleMenuItemClick(item)}
            >
              <span>{item.label}</span>

              <span className={styles.itemRight}>
                {item.badge !== null && item.badge !== undefined && <span className={styles.badge}>{item.badge}</span>}

                {item.right && <span className={styles.rightLabel}>{item.right}</span>}

                {item.icon && <span className={styles.icon}>{item.icon}</span>}
              </span>
            </button>
          ))}
        </div>
      )}

      {activeSubmenu && (
        <div className={styles.submenu}>
          {activeSubmenu.submenu.map((item) => (
            <button
              type='button'
              key={item}
              className={styles.submenuItem}
            >
              {item}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
