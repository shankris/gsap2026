"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, ChevronUp, CheckCircle2, CircleDashed, ArrowUpRight } from "lucide-react";
import styles from "./Demo.module.css";

const components = [
  {
    title: "Alert Dialog",
    href: "#alert-dialog",
    description: "A modal dialog that interrupts the user with important content and expects a response.",
  },
  {
    title: "Hover Card",
    href: "#hover-card",
    description: "Preview additional content when hovering over a link.",
  },
  {
    title: "Progress",
    href: "#progress",
    description: "An indicator showing the completion progress of a task.",
  },
  {
    title: "Scroll Area",
    href: "#scroll-area",
    description: "A scrollable area with a visually distinct scrollbar.",
  },
  {
    title: "Tabs",
    href: "#tabs",
    description: "Layered sections of content displayed one at a time.",
  },
  {
    title: "Tooltip",
    href: "#tooltip",
    description: "A popup that displays information on hover or keyboard focus.",
  },
];

const menuItems = [
  { id: "start", label: "Getting started", width: 390 },
  { id: "components", label: "Components", width: 600 },
  { id: "icons", label: "With Icon", width: 220 },
];

const panelTransition = {
  duration: 0.35,
  ease: [0.22, 1, 0.36, 1],
};

function MenuLink({ href, title, description }) {
  return (
    <a
      className={styles.menuLink}
      href={href}
    >
      <span className={styles.linkContent}>
        <span className={styles.linkTitle}>{title}</span>
        {description && <span className={styles.linkDescription}>{description}</span>}
      </span>
      <ArrowUpRight
        size={14}
        strokeWidth={2}
        className={styles.chevron}
      />
    </a>
  );
}

function GettingStarted() {
  return (
    <div className={styles.startContent}>
      <MenuLink
        href='#introduction'
        title='Introduction'
        description='Reusable components built for modern interfaces.'
      />
      <MenuLink
        href='#installation'
        title='Installation'
        description='Install dependencies and structure your app.'
      />
      <MenuLink
        href='#typography'
        title='Typography'
        description='Styles for headings, paragraphs, and lists.'
      />
    </div>
  );
}

function ComponentsContent() {
  return (
    <div className={styles.componentsContent}>
      {components.map((component) => (
        <MenuLink
          key={component.title}
          href={component.href}
          title={component.title}
          description={component.description}
        />
      ))}
    </div>
  );
}

function IconContent() {
  return (
    <div className={styles.iconContent}>
      <a
        href='#backlog'
        className={styles.iconLink}
      >
        <AlertCircle size={17} />
        <span>Backlog</span>
      </a>
      <a
        href='#todo'
        className={styles.iconLink}
      >
        <CircleDashed size={17} />
        <span>To Do</span>
      </a>
      <a
        href='#done'
        className={styles.iconLink}
      >
        <CheckCircle2 size={17} />
        <span>Done</span>
      </a>
    </div>
  );
}

export default function Nav07() {
  const [activeMenu, setActiveMenu] = useState(null);
  const rootRef = useRef(null);

  const activeItem = menuItems.find((item) => item.id === activeMenu);

  function toggleMenu(id) {
    setActiveMenu((current) => (current === id ? null : id));
  }

  function handlePointerEnter(id) {
    if (activeMenu) {
      setActiveMenu(id);
    }
  }

  useEffect(() => {
    function handlePointerDown(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setActiveMenu(null);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setActiveMenu(null);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div className={styles.demo}>
      <div className={styles.demoStage}>
        <div
          className={styles.navigation}
          ref={rootRef}
        >
          <div className={styles.navigationList}>
            {menuItems.map((item) => (
              <button
                key={item.id}
                type='button'
                className={`${styles.trigger} ${activeMenu === item.id ? styles.triggerActive : ""}`}
                aria-expanded={activeMenu === item.id}
                onClick={() => toggleMenu(item.id)}
                onPointerEnter={() => handlePointerEnter(item.id)}
              >
                {item.label}
                <ChevronUp
                  size={13}
                  strokeWidth={2}
                  className={`${styles.chevron} ${activeMenu === item.id ? styles.chevronOpen : ""}`}
                />
              </button>
            ))}

            <a
              className={styles.docsLink}
              href='#docs'
            >
              Docs
            </a>
          </div>

          <AnimatePresence>
            {activeMenu && activeItem && (
              <motion.div
                className={styles.positioner}
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={panelTransition}
              >
                <motion.div
                  className={styles.popup}
                  layout
                  animate={{ width: activeItem.width }}
                  transition={{
                    layout: panelTransition,
                    width: panelTransition,
                  }}
                >
                  <div className={styles.viewport}>
                    <AnimatePresence
                      mode='wait'
                      initial={false}
                    >
                      <motion.div
                        key={activeMenu}
                        className={styles.panelContent}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        transition={{
                          duration: 0.2,
                          ease: "easeOut",
                        }}
                      >
                        {activeMenu === "start" && <GettingStarted />}
                        {activeMenu === "components" && <ComponentsContent />}
                        {activeMenu === "icons" && <IconContent />}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
