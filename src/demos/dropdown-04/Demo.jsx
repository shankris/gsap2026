/* src/demos/dropdown-04/Demo.jsx */
"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Brain, Check, ChevronUp, Feather, Gauge, Zap } from "lucide-react";
import styles from "./Demo.module.css";

const DEFAULT_MODELS = [
  {
    id: "opus",
    name: "Opus",
    description: "Deepest reasoning for complex work",
    icon: Brain,
    badge: "Pro",
  },
  {
    id: "sonnet",
    name: "Sonnet",
    description: "Smart and fast for everyday tasks",
    icon: Gauge,
  },
  {
    id: "haiku",
    name: "Haiku",
    description: "Fastest answers for quick asks",
    icon: Zap,
  },
  {
    id: "writer",
    name: "Writer",
    description: "Tuned for long-form drafting",
    icon: Feather,
    badge: "New",
  },
];

function squirclePath(width, height, radius, inset = 0) {
  const w = Math.max(0, width - inset * 2);
  const h = Math.max(0, height - inset * 2);

  if (!w || !h) return "";

  const r = Math.min(radius, w / 2, h / 2);
  const x = inset;
  const y = inset;
  const c = 0.5522847498;

  return [`M ${x + r} ${y}`, `L ${x + w - r} ${y}`, `C ${x + w - r * (1 - c)} ${y}, ${x + w} ${y + r * (1 - c)}, ${x + w} ${y + r}`, `L ${x + w} ${y + h - r}`, `C ${x + w} ${y + h - r * (1 - c)}, ${x + w - r * (1 - c)} ${y + h}, ${x + w - r} ${y + h}`, `L ${x + r} ${y + h}`, `C ${x + r * (1 - c)} ${y + h}, ${x} ${y + h - r * (1 - c)}, ${x} ${y + h - r}`, `L ${x} ${y + r}`, `C ${x} ${y + r * (1 - c)}, ${x + r * (1 - c)} ${y}, ${x + r} ${y}`, "Z"].join(" ");
}

function useSquircle(radius = 12) {
  const [element, setElement] = useState(null);
  const [box, setBox] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!element) return undefined;

    const update = () => {
      const rect = element.getBoundingClientRect();

      setBox({
        width: rect.width,
        height: rect.height,
      });
    };

    update();

    const observer = new ResizeObserver(update);
    observer.observe(element);

    return () => observer.disconnect();
  }, [element]);

  const path = squirclePath(box.width, box.height, radius);

  return {
    ref: setElement,
    box,
    style: path ? { clipPath: `path("${path}")` } : { borderRadius: radius },
  };
}

function SquircleStroke({ box, radius = 12 }) {
  if (!box.width || !box.height) return null;

  const path = squirclePath(box.width, box.height, radius, 0.5);

  return (
    <svg
      className={styles.squircleStroke}
      viewBox={`0 0 ${box.width} ${box.height}`}
      preserveAspectRatio='none'
      aria-hidden='true'
    >
      <path d={path} />
    </svg>
  );
}

function IconTile({ icon: Icon }) {
  const squircle = useSquircle(9);

  return (
    <div
      ref={squircle.ref}
      className={styles.iconTile}
      style={squircle.style}
    >
      <Icon
        size={16}
        strokeWidth={1.8}
      />
    </div>
  );
}

function ModelBadge({ children }) {
  const squircle = useSquircle(5);

  return (
    <span
      ref={squircle.ref}
      className={styles.modelBadge}
      style={squircle.style}
    >
      {children}
    </span>
  );
}

function ModelRow({ model, selected, active, onSelect, onHover, id }) {
  const squircle = useSquircle(10);

  return (
    <motion.button
      id={id}
      type='button'
      role='option'
      aria-selected={selected}
      className={`${styles.modelRow} ${active ? styles.modelRowActive : ""} ${selected ? styles.modelRowSelected : ""}`}
      ref={squircle.ref}
      style={squircle.style}
      onClick={onSelect}
      onMouseEnter={onHover}
      whileTap={{ scale: 0.985 }}
      transition={{ duration: 0.15 }}
    >
      <IconTile icon={model.icon} />

      <span className={styles.modelCopy}>
        <span className={styles.modelTitleLine}>
          <span className={styles.modelName}>{model.name}</span>
          {model.badge && <ModelBadge>{model.badge}</ModelBadge>}
        </span>

        <span className={styles.modelDescription}>{model.description}</span>
      </span>

      <span className={styles.modelCheck}>
        <AnimatePresence>
          {selected && (
            <motion.span
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.16 }}
            >
              <Check
                size={16}
                strokeWidth={2.2}
              />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </motion.button>
  );
}

function ThinkingToggle({ enabled, onChange }) {
  const squircle = useSquircle(10);

  return (
    <div
      ref={squircle.ref}
      className={styles.thinkingRow}
      style={squircle.style}
    >
      <div className={styles.thinkingCopy}>
        <span className={styles.thinkingTitle}>Extended thinking</span>
        <span className={styles.thinkingDescription}>Reason step by step before answering</span>
      </div>

      <button
        type='button'
        role='switch'
        aria-checked={enabled}
        aria-label='Extended thinking'
        className={`${styles.switch} ${enabled ? styles.switchEnabled : ""}`}
        onClick={() => onChange(!enabled)}
      >
        <motion.span
          className={styles.switchKnob}
          animate={{ x: enabled ? 16 : 0 }}
          transition={{
            type: "spring",
            stiffness: 500,
            damping: 32,
          }}
        />
      </button>
    </div>
  );
}

export default function Dropdown04({ models = DEFAULT_MODELS, defaultModel, defaultOpen = false, showThinkingToggle = true, onChange, onThinkingChange, className = "" }) {
  const generatedId = useId();
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const listRef = useRef(null);

  const availableModels = models.length ? models : DEFAULT_MODELS;

  const [open, setOpen] = useState(defaultOpen);
  const [selectedId, setSelectedId] = useState(defaultModel ?? availableModels[0].id);
  const [thinking, setThinking] = useState(true);

  const [activeIndex, setActiveIndex] = useState(() => {
    const index = availableModels.findIndex((model) => model.id === (defaultModel ?? availableModels[0].id));

    return index >= 0 ? index : 0;
  });

  const selectedModel = availableModels.find((model) => model.id === selectedId) ?? availableModels[0];

  const selectedIndex = Math.max(
    0,
    availableModels.findIndex((model) => model.id === selectedModel.id),
  );

  const TriggerIcon = selectedModel.icon;
  const activeModel = availableModels[activeIndex] ?? selectedModel;

  const triggerSquircle = useSquircle(10);
  const panelSquircle = useSquircle(16);

  useEffect(() => {
    setOpen(defaultOpen);
  }, [defaultOpen]);

  useEffect(() => {
    if (!open) return undefined;

    function handlePointerDown(event) {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    setActiveIndex(selectedIndex);
    listRef.current?.focus({ preventScroll: true });
  }, [open, selectedIndex]);

  useEffect(() => {
    if (!open) return;

    const activeOption = listRef.current?.querySelector(`[id="${generatedId}-model-${activeModel.id}"]`);

    activeOption?.scrollIntoView({ block: "nearest" });
  }, [open, activeModel.id, generatedId]);

  function chooseModel(model) {
    setSelectedId(model.id);

    setActiveIndex(availableModels.findIndex((item) => item.id === model.id));

    setOpen(false);
    onChange?.(model);
    triggerRef.current?.focus();
  }

  function toggleThinking() {
    const nextValue = !thinking;

    setThinking(nextValue);
    onThinkingChange?.(nextValue);
  }

  function handleTriggerKeyDown(event) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();

      if (!open) {
        setOpen(true);
        setActiveIndex(selectedIndex);
      } else {
        setActiveIndex((current) => {
          const direction = event.key === "ArrowDown" ? 1 : -1;

          return (current + direction + availableModels.length) % availableModels.length;
        });
      }
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setOpen((current) => !current);
    }
  }

  function handleListKeyDown(event) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();

      setActiveIndex((current) => {
        const direction = event.key === "ArrowDown" ? 1 : -1;

        return (current + direction + availableModels.length) % availableModels.length;
      });
    }

    if (event.key === "Enter") {
      event.preventDefault();
      chooseModel(activeModel);
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    }
  }

  return (
    <MotionConfig reducedMotion='user'>
      <div
        ref={rootRef}
        className={`${styles.demo} ${className}`}
      >
        <div className={styles.stage}>
          <div className={styles.picker}>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  key='model-popover'
                  className={styles.popoverWrap}
                  initial={{
                    opacity: 0,
                    height: 0,
                    marginBottom: 0,
                  }}
                  animate={{
                    opacity: 1,
                    height: "auto",
                    marginBottom: 8,
                  }}
                  exit={{
                    opacity: 0,
                    height: 0,
                    marginBottom: 0,
                  }}
                  transition={{
                    height: {
                      duration: 0.24,
                      ease: [0.22, 1, 0.36, 1],
                    },
                    opacity: { duration: 0.16 },
                    marginBottom: { duration: 0.2 },
                  }}
                >
                  <motion.div
                    ref={panelSquircle.ref}
                    className={styles.popover}
                    style={panelSquircle.style}
                    initial={{
                      y: 8,
                      scale: 0.97,
                      filter: "blur(3px)",
                    }}
                    animate={{
                      y: 0,
                      scale: 1,
                      filter: "blur(0px)",
                    }}
                    exit={{
                      y: 5,
                      scale: 0.98,
                      filter: "blur(2px)",
                    }}
                    transition={{
                      duration: 0.2,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <div
                      ref={listRef}
                      className={styles.modelList}
                      role='listbox'
                      aria-label='Choose a model'
                      aria-activedescendant={`${generatedId}-model-${activeModel.id}`}
                      tabIndex={0}
                      onKeyDown={handleListKeyDown}
                      onMouseLeave={() => setActiveIndex(selectedIndex)}
                    >
                      {availableModels.map((model, index) => (
                        <ModelRow
                          key={model.id}
                          id={`${generatedId}-model-${model.id}`}
                          model={model}
                          selected={model.id === selectedId}
                          active={index === activeIndex}
                          onSelect={() => chooseModel(model)}
                          onHover={() => setActiveIndex(index)}
                        />
                      ))}
                    </div>

                    {showThinkingToggle && (
                      <>
                        <div className={styles.separator} />

                        <ThinkingToggle
                          enabled={thinking}
                          onChange={toggleThinking}
                        />
                      </>
                    )}

                    <SquircleStroke
                      box={panelSquircle.box}
                      radius={16}
                    />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              ref={triggerRef}
              type='button'
              className={styles.trigger}
              style={triggerSquircle.style}
              onClick={() => setOpen((current) => !current)}
              onKeyDown={handleTriggerKeyDown}
              aria-haspopup='listbox'
              aria-expanded={open}
              aria-label={`Selected model: ${selectedModel.name}`}
              whileTap={{ scale: 0.985 }}
              transition={{ duration: 0.15 }}
            >
              <span className={styles.triggerLeft}>
                <AnimatePresence
                  mode='popLayout'
                  initial={false}
                >
                  <motion.span
                    key={selectedModel.id}
                    className={styles.triggerIcon}
                    initial={{ opacity: 0, y: 4, scale: 0.85 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.85 }}
                    transition={{ duration: 0.16 }}
                  >
                    <TriggerIcon
                      size={15}
                      strokeWidth={1.9}
                    />
                  </motion.span>
                </AnimatePresence>

                <span className={styles.triggerLabel}>
                  <AnimatePresence
                    mode='wait'
                    initial={false}
                  >
                    <motion.span
                      key={selectedModel.id}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.14 }}
                    >
                      {selectedModel.name}
                    </motion.span>
                  </AnimatePresence>

                  {showThinkingToggle && thinking && <span className={styles.thinkingIndicator}>· Thinking</span>}
                </span>
              </span>

              <motion.span
                className={styles.triggerChevron}
                animate={{ rotate: open ? 180 : 0 }}
                transition={{
                  duration: 0.2,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <ChevronUp
                  size={15}
                  strokeWidth={1.8}
                />
              </motion.span>

              <SquircleStroke
                box={triggerSquircle.box}
                radius={10}
              />
            </motion.button>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
