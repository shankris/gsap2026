"use client";

// src/demos/list-02/Demo.jsx

import { Component, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import gsap from "gsap";
import { GripVertical, Calendar, ExternalLink } from "lucide-react";
import styles from "./Demo.module.css";

// -----------------------------------------------------------------------------
// Spring and motion helpers — translated from motion-curves.ts
// -----------------------------------------------------------------------------

const gsapTicker = {
  add(callback) {
    const tick = (_time, deltaTime) => callback(deltaTime);
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  },
};

function springAt(options = {}) {
  const { stiffness = 100, damping = 10, mass = 1, velocity = 0 } = options;

  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  const omega0 = Math.sqrt(stiffness / mass);
  const delta = 1;
  const v0 = -velocity;

  if (zeta < 1) {
    const omegaD = omega0 * Math.sqrt(1 - zeta * zeta);

    return (t) => {
      const envelope = Math.exp(-zeta * omega0 * t);

      return 1 - envelope * (((v0 + zeta * omega0 * delta) / omegaD) * Math.sin(omegaD * t) + delta * Math.cos(omegaD * t));
    };
  }

  if (zeta === 1) {
    return (t) => 1 - Math.exp(-omega0 * t) * (delta + (v0 + omega0 * delta) * t);
  }

  const omegaD = omega0 * Math.sqrt(zeta * zeta - 1);

  return (t) => {
    const envelope = Math.exp(-zeta * omega0 * t);
    const frequency = Math.min(omegaD * t, 300);

    return 1 - (envelope * ((v0 + zeta * omega0 * delta) * Math.sinh(frequency) + omegaD * delta * Math.cosh(frequency))) / omegaD;
  };
}

function springDuration(options = {}) {
  const at = springAt(options);
  const restDelta = options.restDelta ?? 0.001;
  const step = 1 / 240;

  let lastOutside = 0;

  for (let t = 0; t <= 10; t += step) {
    if (Math.abs(1 - at(t)) > restDelta) {
      lastOutside = t;
    } else if (t - lastOutside > 0.1) {
      break;
    }
  }

  return Math.max(lastOutside + step, step);
}

function springEase(options = {}) {
  const duration = springDuration(options);
  const at = springAt(options);

  return {
    duration,
    ease: (progress) => (progress >= 1 ? 1 : at(progress * duration)),
  };
}

function createSpringFollower(initial, onUpdate, options = {}) {
  const { stiffness = 100, damping = 10, mass = 1, ticker = gsapTicker } = options;

  const restDelta = options.restDelta ?? 0.01;
  const restSpeed = options.restSpeed ?? 0.01;

  let value = initial;
  let target = initial;
  let velocity = 0;
  let stop = null;

  const step = (deltaMs) => {
    const steps = Math.min(Math.max(Math.round(deltaMs), 1), 250);

    for (let i = 0; i < steps; i++) {
      const force = -stiffness * (value - target) - damping * velocity;

      velocity += (force / mass) * 0.001;
      value += velocity * 0.001;
    }

    if (Math.abs(target - value) < restDelta && Math.abs(velocity) < restSpeed) {
      value = target;
      velocity = 0;
      stop?.();
      stop = null;
    }

    onUpdate(value);
  };

  return {
    set(next) {
      target = next;

      if (!stop && value !== target) {
        stop = ticker.add(step);
      }
    },

    jump(next) {
      stop?.();
      stop = null;
      value = target = next;
      velocity = 0;
      onUpdate(value);
    },

    get: () => value,

    destroy() {
      stop?.();
      stop = null;
    },
  };
}

// -----------------------------------------------------------------------------
// Motion configuration — same values as the original component
// -----------------------------------------------------------------------------

const CARD_SPRING = {
  stiffness: 350,
  damping: 25,
};

const LAYOUT = springEase(CARD_SPRING);

const RETURN_SPRING = {
  stiffness: 200,
  damping: 40,
};

function isPrimaryPointer(event) {
  return event.pointerType === "mouse" ? event.button === 0 : event.isPrimary !== false;
}

function panVelocity(history) {
  if (history.length < 2) return 0;

  const last = history[history.length - 1];
  let from = history[0];

  for (let i = history.length - 1; i >= 0; i--) {
    from = history[i];

    if (last.t - from.t > 100) break;
  }

  const time = (last.t - from.t) / 1000;

  if (time === 0) return 0;

  const velocity = (last.y - from.y) / time;

  return Number.isFinite(velocity) ? velocity : 0;
}

// -----------------------------------------------------------------------------
// Card rendering
// -----------------------------------------------------------------------------

const initialCards = [
  {
    id: "1",
    title: "System Performance Audit",
    description: "Optimize bundle splitting, reduce LCP to 0.8s, and tree-shake unused assets",
    date: "2026-08-30",
    badge: "PERFORMANCE",
    accent: "amber",
  },
  {
    id: "2",
    title: "Security Vulnerability Patch",
    description: "Upgrade dependencies, sanitize input payloads, and rotate API tokens",
    date: "2026-08-30",
    badge: "SECURITY",
    accent: "emerald",
  },
  {
    id: "3",
    title: "UI Component Library Release",
    description: "Publish version 2.4 with dark mode token updates and accessible aria roles",
    date: "2026-08-30",
    badge: "LIBRARY",
    accent: "purple",
  },
  {
    id: "4",
    title: "Database Schema Migration",
    description: "Execute zero-downtime PostgreSQL indexing and partition query optimization",
    date: "2026-08-30",
    badge: "DATABASE",
    accent: "blue",
    linkText: "View database migration logs",
    linkUrl: "#",
  },
];

function SingleCardItem({ item, reorder }) {
  const id = String(item.id);

  const ref = useCallback((element) => reorder.register(id, element), [reorder, id]);

  return (
    <li
      ref={ref}
      id={id}
      className={`${styles.card} ${styles[item.accent]}`}
    >
      <div className={styles.accentBar} />

      <div className={styles.content}>
        <div className={styles.header}>
          <h3 className={styles.title}>{item.title}</h3>

          <span className={styles.badge}>{item.badge}</span>
        </div>

        <p className={styles.description}>{item.description}</p>

        <div className={styles.footer}>
          <div className={styles.date}>
            <Calendar size={14} />
            <span>{item.date}</span>
          </div>

          {item.linkText && (
            <a
              href={item.linkUrl || "#"}
              className={styles.link}
              onClick={(event) => {
                if (!item.linkUrl || item.linkUrl === "#") {
                  event.preventDefault();
                }
              }}
            >
              <span>{item.linkText}</span>
              <ExternalLink size={12} />
            </a>
          )}
        </div>
      </div>

      <div
        className={styles.dragHandle}
        onPointerDown={(event) => reorder.press(id, event.nativeEvent)}
        aria-label='Drag to reorder'
        role='button'
        tabIndex={0}
      >
        <GripVertical size={20} />
      </div>
    </li>
  );
}

// -----------------------------------------------------------------------------
// Reorder engine — translated from the original createReorderer()
// -----------------------------------------------------------------------------

function createReorderer() {
  const cards = { current: new Map() };
  const drag = { current: null };
  const list = { current: [] };
  const reorder = { current: () => {} };

  const paintCard = (motion) => {
    const offset = motion.y + motion.layoutY;

    motion.el.style.transform = offset || motion.scale !== 1 ? `translateY(${offset}px) scale(${motion.scale})` : "none";

    motion.el.style.zIndex = motion.y ? "1" : "unset";
  };

  const goHome = (motion) => {
    gsap.killTweensOf(motion, "y");

    const from = motion.y;

    if (!from) return;

    if (Math.abs(from) <= 1) {
      motion.y = 0;
      paintCard(motion);
      return;
    }

    const { duration, ease } = springEase({
      ...RETURN_SPRING,
      restDelta: 1 / Math.abs(from),
    });

    gsap.to(motion, {
      y: 0,
      duration,
      ease,
      onUpdate: () => paintCard(motion),
    });
  };

  const swapIfPast = (id, offset, velocity) => {
    const items = list.current;
    const index = items.findIndex((item) => String(item.id) === id);

    if (index === -1) return;

    const direction = velocity > 0 ? 1 : -1;
    const next = items[index + direction];

    const card = cards.current.get(id)?.el;
    const other = next ? cards.current.get(String(next.id))?.el : null;

    if (!card || !other) return;

    const otherCentre = other.offsetTop + other.offsetHeight / 2;

    const past = direction === 1 ? card.offsetTop + card.offsetHeight + offset > otherCentre : card.offsetTop + offset < otherCentre;

    if (!past) return;

    const reordered = [...items];
    const [moved] = reordered.splice(index, 1);

    reordered.splice(index + direction, 0, moved);

    flushSync(() => reorder.current(reordered));
  };

  const move = (event) => {
    const session = drag.current;

    if (!session || event.pointerId !== session.pointerId) {
      return;
    }

    const motion = cards.current.get(session.id);

    if (!motion) return;

    session.history.push({
      y: event.pageY,
      t: performance.now(),
    });

    const dy = (event.pageY - session.startY) / session.scale;

    if (!session.started) {
      if (Math.hypot(event.pageX - session.startX, dy) < 3) {
        return;
      }

      session.started = true;
      session.origin = motion.y;
      motion.lift.set(1.02);
    }

    motion.y = session.origin + dy;

    paintCard(motion);

    const velocity = panVelocity(session.history);

    if (velocity) {
      swapIfPast(session.id, motion.y, velocity);
    }
  };

  const detach = () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", end);
    window.removeEventListener("pointercancel", end);
  };

  const finish = () => {
    const session = drag.current;

    drag.current = null;
    detach();

    const motion = session && cards.current.get(session.id);

    if (!session || !motion) return;

    if (session.started) {
      motion.lift.set(1);
    }

    goHome(motion);
  };

  function end(event) {
    const session = drag.current;

    if (!session || event.pointerId !== session.pointerId) {
      return;
    }

    finish();
  }

  const reorderer = {
    sync(items, onReorder) {
      list.current = items;
      reorder.current = onReorder;
    },

    snapshot() {
      return new Map(Array.from(cards.current, ([id, motion]) => [id, motion.el.offsetTop]));
    },

    settle(before) {
      cards.current.forEach((motion, id) => {
        const was = before.get(id);

        if (was === undefined) return;

        const delta = was - motion.el.offsetTop;

        if (!delta) return;

        const session = drag.current;

        if (session?.started && session.id === id) {
          session.origin += delta;
          motion.y += delta;
          paintCard(motion);
          return;
        }

        gsap.killTweensOf(motion, "layoutY");

        motion.layoutY += delta;

        paintCard(motion);

        gsap.to(motion, {
          layoutY: 0,
          duration: LAYOUT.duration,
          ease: LAYOUT.ease,
          onUpdate: () => paintCard(motion),
        });
      });
    },

    register(id, element) {
      const old = cards.current.get(id);

      if (old && old.el === element) return;

      if (old) {
        old.lift.destroy();
        gsap.killTweensOf(old);
        cards.current.delete(id);
      }

      if (!element) return;

      const motion = {
        el: element,
        y: 0,
        layoutY: 0,
        scale: 1,
        lift: null,
      };

      motion.lift = createSpringFollower(
        1,
        (value) => {
          motion.scale = value;
          paintCard(motion);
        },
        {
          ...CARD_SPRING,
          ticker: gsapTicker,
        },
      );

      cards.current.set(id, motion);
    },

    press(id, event) {
      if (drag.current?.event === event || !isPrimaryPointer(event)) {
        return;
      }

      if (drag.current) finish();

      const motion = cards.current.get(id);

      if (!motion) return;

      gsap.killTweensOf(motion, "y");

      const scale = motion.el.offsetHeight ? motion.el.getBoundingClientRect().height / motion.el.offsetHeight : 1;

      drag.current = {
        id,
        event,
        pointerId: event.pointerId,
        startX: event.pageX,
        startY: event.pageY,
        origin: motion.y,
        started: false,
        history: [
          {
            y: event.pageY,
            t: performance.now(),
          },
        ],
        scale: scale || 1,
      };

      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", end);
      window.addEventListener("pointercancel", end);
    },

    destroy() {
      drag.current = null;
      detach();

      cards.current.forEach((motion) => {
        motion.lift.destroy();
        gsap.killTweensOf(motion);
      });

      cards.current.clear();
    },
  };

  return reorderer;
}

// -----------------------------------------------------------------------------
// Capture card positions before React commits a reordered list
// -----------------------------------------------------------------------------

class BeforeCommit extends Component {
  getSnapshotBeforeUpdate() {
    this.props.capture();
    return null;
  }

  componentDidUpdate() {}

  render() {
    return this.props.children;
  }
}

// -----------------------------------------------------------------------------
// Demo
// -----------------------------------------------------------------------------

export default function List02() {
  const [items, setItems] = useState(initialCards);

  const [reorder] = useState(createReorderer);

  const before = useRef(new Map());

  useEffect(() => {
    return () => reorder.destroy();
  }, [reorder]);

  const handleReorder = (newItems) => {
    setItems(newItems);
  };

  const captureBefore = () => {
    before.current = reorder.snapshot();
  };

  useLayoutEffect(() => {
    reorder.sync(items, handleReorder);
    reorder.settle(before.current);
  });

  return (
    <BeforeCommit capture={captureBefore}>
      <div className={styles.container}>
        <ul className={styles.list}>
          {items.map((item) => (
            <SingleCardItem
              key={item.id}
              item={item}
              reorder={reorder}
            />
          ))}
        </ul>
      </div>
    </BeforeCommit>
  );
}
