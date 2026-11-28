/* src/demos/dropdown-02/Demo.jsx */
"use client";

import { useState } from "react";
import { ArrowLeft, ChevronDown, ChevronRight, Code, FileText, Folder, Globe, HardDrive, Headphones, Image as ImageIcon, Keyboard, Laptop, LogOut, Mouse, Rocket, Server, Smartphone, UserCircle } from "lucide-react";

import styles from "./Demo.module.css";
import menuItems from "./data.json";

const PANEL_WIDTH = 230;
const ITEM_HEIGHT = 56;

const iconMap = {
  account_circle: UserCircle,
  expand_more: ChevronDown,
  chevron_right: ChevronRight,
  arrow_back: ArrowLeft,
  build: Code,
  code: Code,
  description: FileText,
  folder: Folder,
  image: ImageIcon,
  globe: Globe,
  server: Server,
  rocket: Rocket,
  smartphone: Smartphone,
  storage: HardDrive,
  mouse: Mouse,
  keyboard: Keyboard,
  headphones: Headphones,
  laptop: Laptop,
  logout: LogOut,
};

function Icon({ icon, className = "" }) {
  const LucideIcon = iconMap[icon];

  return (
    <span
      className={`${styles.iconSlot} ${className}`}
      aria-hidden='true'
    >
      {LucideIcon && (
        <LucideIcon
          size={20}
          strokeWidth={1.8}
        />
      )}
    </span>
  );
}

function MenuButton({ name, icon, hasSubItems = false, onClick }) {
  return (
    <button
      type='button'
      className={styles.menuButton}
      onClick={onClick}
    >
      <Icon icon={icon} />

      <span>{name}</span>

      {hasSubItems && (
        <Icon
          icon='chevron_right'
          className={styles.chevron}
        />
      )}
    </button>
  );
}

export default function Demo({ userName = "Kim Wilson", items = menuItems }) {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPath, setMenuPath] = useState([]);

  const levels = [items, ...menuPath.map((item) => item.subItems)];

  const currentLevel = levels.length - 1;
  const currentItems = levels[currentLevel];

  const menuHeight = (currentItems.length + (currentLevel > 0 ? 1 : 0)) * ITEM_HEIGHT;

  const openSubMenu = (item) => {
    if (item.subItems?.length) {
      setMenuPath((currentPath) => [...currentPath, item]);
    }
  };

  const goBack = () => {
    setMenuPath((currentPath) => currentPath.slice(0, -1));
  };

  const closeMenu = () => {
    setIsOpen(false);
    setMenuPath([]);
  };

  return (
    <section className={styles.page}>
      <div className={`${styles.dropdown} ${isOpen ? styles.dropdownOpen : ""}`}>
        <button
          type='button'
          className={styles.trigger}
          aria-expanded={isOpen}
          onClick={() => {
            if (isOpen) {
              closeMenu();
            } else {
              setIsOpen(true);
            }
          }}
        >
          <Icon icon='account_circle' />

          <span>{userName}</span>

          <Icon
            icon='expand_more'
            className={styles.chevron}
          />
        </button>

        <div
          className={styles.menu}
          style={{ height: `${menuHeight}px` }}
        >
          <div
            className={styles.menuInner}
            style={{
              width: `${levels.length * PANEL_WIDTH}px`,
              transform: `translateX(-${currentLevel * PANEL_WIDTH}px)`,
            }}
          >
            {levels.map((levelItems, levelIndex) => (
              <div
                key={levelIndex}
                className={styles.menuPanel}
              >
                {levelIndex > 0 && (
                  <MenuButton
                    name={menuPath[levelIndex - 1].name}
                    icon='arrow_back'
                    onClick={goBack}
                  />
                )}

                {levelItems.map((item) => (
                  <MenuButton
                    key={item.name}
                    name={item.name}
                    icon={item.icon}
                    hasSubItems={Boolean(item.subItems?.length)}
                    onClick={() => openSubMenu(item)}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
