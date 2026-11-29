/* src/demos/darkMode-02/Demo.jsx */
"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { Monitor, Moon, Sun } from "lucide-react";
import styles from "./Demo.module.css";

const NEXT = {
  light: "system",
  system: "dark",
  dark: "light",
};

const ICONS = {
  light: Sun,
  system: Monitor,
  dark: Moon,
};

function getSystemTheme() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export default function Demo() {
  const [theme, setTheme] = useState("light");
  const [resolvedTheme, setResolvedTheme] = useState("light");

  useEffect(() => {
    if (theme !== "system") return;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const updateSystemTheme = () => {
      setResolvedTheme(getSystemTheme());
    };

    updateSystemTheme();
    mediaQuery.addEventListener("change", updateSystemTheme);

    return () => {
      mediaQuery.removeEventListener("change", updateSystemTheme);
    };
  }, [theme]);

  const toggleTheme = (event) => {
    const nextTheme = NEXT[theme];
    const nextResolved = nextTheme === "system" ? getSystemTheme() : nextTheme;

    const rect = event.currentTarget.getBoundingClientRect();

    document.documentElement.style.setProperty("--theme-transition-x", `${rect.left + rect.width / 2}px`);

    document.documentElement.style.setProperty("--theme-transition-y", `${rect.top + rect.height / 2}px`);

    const updateTheme = () => {
      flushSync(() => {
        setTheme(nextTheme);
        setResolvedTheme(nextResolved);
      });
    };

    if (document.startViewTransition) {
      document.startViewTransition(updateTheme);
    } else {
      updateTheme();
    }
  };

  const Icon = ICONS[theme];

  return (
    <div
      className={styles.demo}
      data-theme={resolvedTheme}
    >
      <div className={styles.page}>
        <header className={styles.header}>
          <div className={styles.brand}>Studio</div>

          <button
            type='button'
            className={styles.toggleButton}
            onClick={toggleTheme}
            aria-label={`Theme: ${theme}. Switch to ${NEXT[theme]}`}
            title={`Theme: ${theme}`}
          >
            <Icon
              size={19}
              strokeWidth={1.8}
            />
          </button>
        </header>

        <main className={styles.content}>
          <span className={styles.eyebrow}>A LITTLE INSPIRATION</span>

          <h2>Design your own space.</h2>

          <p className={styles.intro}>Good design is not just about how things look. It's about creating an experience that feels natural, comfortable, and easy to use.</p>

          <div className={styles.card}>
            <span className={styles.cardLabel}>THE DAILY NOTE</span>

            <h3>Make room for what matters.</h3>

            <p>Sometimes the best ideas come when we slow down, simplify our surroundings, and focus on the things that make a difference.</p>

            <p>A thoughtful space gives your mind the freedom to explore new possibilities. Start small, stay curious, and enjoy the process.</p>
          </div>

          <p className={styles.footerText}>
            Current theme: <strong>{resolvedTheme}</strong>
            <span className={styles.separator}>·</span>
            Selected: <strong>{theme}</strong>
          </p>
        </main>
      </div>
    </div>
  );
}
