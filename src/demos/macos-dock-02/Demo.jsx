/* src/demos/macos-dock-02/Demo.jsx */
"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Code2, Compass, FolderGit2, Home, Mail, Settings, Sparkles, Terminal } from "lucide-react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const ITEMS = [
  { id: "home", label: "Dashboard", icon: Home },
  { id: "compass", label: "Explore", icon: Compass },
  { id: "mail", label: "Messages", icon: Mail, badge: 3 },
  { id: "terminal", label: "Terminal", icon: Terminal },
  { id: "projects", label: "Repositories", icon: FolderGit2 },
  { id: "ai", label: "AI Assistant", icon: Sparkles, accent: true },
  { id: "code", label: "Code", icon: Code2 },
  { id: "settings", label: "Settings", icon: Settings },
];

const SIZE_SPRING = { mass: 0.1, stiffness: 150, damping: 12 };
const TOOLTIP_EASE = "power1.out";
const DOT_EASE = "cubic-bezier(0.4, 0, 0.1, 1)";

function createSpringFollower(initial, onUpdate) {
  let value = initial;
  let target = initial;
  let velocity = 0;
  let active = false;

  const step = (_time, deltaTime) => {
    const steps = Math.min(Math.max(Math.round(deltaTime || 16), 1), 250);

    for (let i = 0; i < steps; i += 1) {
      const force = -SIZE_SPRING.stiffness * (value - target) - SIZE_SPRING.damping * velocity;

      velocity += (force / SIZE_SPRING.mass) * 0.001;
      value += velocity * 0.001;
    }

    if (Math.abs(target - value) < 0.01 && Math.abs(velocity) < 0.01) {
      value = target;
      velocity = 0;
      gsap.ticker.remove(step);
      active = false;
    }

    onUpdate(value);
  };

  return {
    set(next) {
      target = next;

      if (!active && value !== target) {
        gsap.ticker.add(step);
        active = true;
      }
    },
    get() {
      return value;
    },
    destroy() {
      gsap.ticker.remove(step);
      active = false;
    },
  };
}

function DockIcon({ item, busRef, dotRef, baseSize, magnification, distance, onSelect }) {
  const buttonRef = useRef(null);
  const tooltipRef = useRef(null);
  const sizingRef = useRef({ baseSize, magnification, distance });
  const retargetRef = useRef(() => {});
  const [isHovered, setIsHovered] = useState(false);

  useLayoutEffect(() => {
    sizingRef.current = { baseSize, magnification, distance };
    retargetRef.current();
  }, [baseSize, magnification, distance]);

  useLayoutEffect(() => {
    const button = buttonRef.current;
    const bus = busRef.current;

    if (!button) return undefined;

    const applySize = (size) => {
      button.style.width = `${size}px`;
      button.style.height = `${size}px`;
    };

    const getTarget = (pointerX) => {
      const { baseSize: base, magnification: peak, distance: reach } = sizingRef.current;

      if (!Number.isFinite(pointerX)) return base;

      const rect = button.getBoundingClientRect();
      const offset = Math.abs(pointerX - rect.left - rect.width / 2);

      if (offset >= reach) return base;

      return peak + (base - peak) * (offset / reach);
    };

    const spring = createSpringFollower(getTarget(bus.x), applySize);

    applySize(spring.get());

    const listener = (x) => spring.set(getTarget(x));

    retargetRef.current = () => listener(bus.x);
    bus.listeners.add(listener);

    return () => {
      bus.listeners.delete(listener);
      spring.destroy();
    };
  }, [busRef]);

  useLayoutEffect(() => {
    const tooltip = tooltipRef.current;
    if (!tooltip) return;

    gsap.killTweensOf(tooltip);

    if (isHovered) {
      gsap.fromTo(
        tooltip,
        { autoAlpha: 0, y: 10, scale: 0.8 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.15,
          ease: TOOLTIP_EASE,
        },
      );
    } else if (gsap.getProperty(tooltip, "opacity") !== 0) {
      gsap.to(tooltip, {
        autoAlpha: 0,
        y: 5,
        scale: 0.8,
        duration: 0.15,
        ease: TOOLTIP_EASE,
      });
    }
  }, [isHovered]);

  const Icon = item.icon;

  return (
    <div className={styles.iconItem}>
      <div
        ref={tooltipRef}
        aria-hidden={!isHovered}
        className={styles.tooltip}
      >
        {item.label}
      </div>

      <button
        ref={buttonRef}
        type='button'
        className={styles.dockButton}
        aria-label={item.label}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={() => {
          onSelect?.();
          setIsHovered(false);
        }}
      >
        {item.badge ? <span className={styles.badge}>{item.badge}</span> : null}

        <span className={styles.iconContent}>
          <Icon
            className={item.accent ? styles.accentIcon : ""}
            size='100%'
            strokeWidth={1.8}
          />
        </span>
      </button>

      <div className={styles.indicatorSlot}>{item.isActive ? <ActiveDot memoryRef={dotRef} /> : null}</div>
    </div>
  );
}

function ActiveDot({ memoryRef }) {
  const dotElementRef = useRef(null);

  useLayoutEffect(() => {
    const element = dotElementRef.current;
    const memory = memoryRef.current;

    if (!element) return undefined;

    const rect = element.getBoundingClientRect();
    const previous = memory.rect;

    if (previous && (previous.x !== rect.x || previous.y !== rect.y)) {
      gsap.fromTo(
        element,
        {
          x: previous.x - rect.x,
          y: previous.y - rect.y,
        },
        {
          x: 0,
          y: 0,
          duration: 0.45,
          ease: DOT_EASE,
        },
      );
    }

    memory.rect = rect;

    return () => {
      memory.rect = element.getBoundingClientRect();
    };
  }, [memoryRef]);

  return (
    <span
      ref={dotElementRef}
      className={styles.activeDot}
    />
  );
}

function Dock({ items, active, onSelect }) {
  const busRef = useRef({ x: Infinity, listeners: new Set() });
  const dotRef = useRef({ rect: null });
  const [screenTier, setScreenTier] = useState("desktop");

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;

      if (width < 480) {
        setScreenTier("mobile");
      } else if (width < 640) {
        setScreenTier("tablet");
      } else {
        setScreenTier("desktop");
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isMobile = screenTier !== "desktop";
  const isSmallMobile = screenTier === "mobile";
  const isCrowded = items.length >= 7;

  const baseSize = isSmallMobile && isCrowded ? 28 : isMobile ? (isCrowded ? 34 : 36) : 48;

  const magnification = isSmallMobile && isCrowded ? 40 : isMobile ? (isCrowded ? 48 : 52) : 80;

  const distance = isSmallMobile && isCrowded ? 70 : isMobile ? 100 : 140;

  const gap = isSmallMobile && isCrowded ? 4 : isMobile ? 6 : 12;

  const publish = (x) => {
    busRef.current.x = x;
    busRef.current.listeners.forEach((listener) => listener(x));
  };

  return (
    <div
      className={styles.dock}
      onMouseMove={(event) => publish(event.clientX)}
      onMouseLeave={() => publish(Infinity)}
    >
      {items.map((item) => (
        <DockIcon
          key={item.id}
          item={{
            ...item,
            isActive: active === item.id,
          }}
          busRef={busRef}
          dotRef={dotRef}
          baseSize={baseSize}
          magnification={magnification}
          distance={distance}
          gap={gap}
          onSelect={() => onSelect(item.id)}
        />
      ))}
    </div>
  );
}

export default function MacOSDock02() {
  const [active, setActive] = useState("home");

  return (
    <section className={styles.demo}>
      <div className={styles.activeLabel}>
        Active App:
        <span>{active}</span>
      </div>

      <div className={styles.dockStage}>
        <Dock
          items={ITEMS}
          active={active}
          onSelect={setActive}
        />
      </div>
    </section>
  );
}
