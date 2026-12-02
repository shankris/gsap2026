/* src/demos/cards-08-progress/Demo.jsx */
"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { BookOpen, Braces, Check, ChevronDown, Globe, RotateCcw, Search } from "lucide-react";
import styles from "./Demo.module.css";

const DEFAULT_STEPS = [
  {
    kind: "search",
    title: "Searched the web",
    detail: "spring damping ratio for UI motion",
    results: ["motion.dev", "web.dev", "nngroup.com"],
  },
  {
    kind: "read",
    title: "Read 3 pages",
    detail: "Collected guidance on easing and duration",
  },
  {
    kind: "code",
    title: "Ran analysis",
    detail: "Compared 12 spring presets by settle time",
  },
  {
    kind: "browse",
    title: "Checked the docs",
    detail: "Verified motion/react transition API",
  },
];

const KIND_ICON = {
  search: Search,
  read: BookOpen,
  code: Braces,
  browse: Globe,
};

const EASE = [0.22, 1, 0.36, 1];

const SPRING = {
  type: "spring",
  stiffness: 420,
  damping: 30,
};

/* -------------------------------------------------------------------------- */
/* Squircle geometry                                                          */
/* -------------------------------------------------------------------------- */

const toRad = (degrees) => (degrees * Math.PI) / 180;

function squirclePath(width, height, radius, inset = 0) {
  const w = Math.max(1, width - inset * 2);
  const h = Math.max(1, height - inset * 2);
  const budget = Math.min(w, h) / 2;
  const r = Math.min(Math.max(radius - inset, 0), budget);
  const f = (number) => number.toFixed(3);

  if (r <= 0.15) {
    return `M ${f(inset)} ${f(inset)} L ${f(w + inset)} ${f(inset)} L ${f(w + inset)} ${f(h + inset)} L ${f(inset)} ${f(h + inset)} Z`;
  }

  const smoothing = Math.min(1, Math.max(0, budget / r - 1));
  const p = Math.min(2 * r, budget);
  const arcMeasure = 90 * (1 - smoothing);
  const arc = Math.sin(toRad(arcMeasure / 2)) * r * Math.SQRT2;
  const alpha = (90 - arcMeasure) / 2;
  const p3ToP4 = r * Math.tan(toRad(alpha / 2));
  const beta = 45 * smoothing;
  const c = p3ToP4 * Math.cos(toRad(beta));
  const d = c * Math.tan(toRad(beta));
  const b = (p - arc - c - d) / 3;
  const a = 2 * b;

  const [A, C, D, R, ARC] = [a, c, d, r, arc].map(f);
  const APB = f(a + b);
  const APBPC = f(a + b + c);
  const BPC = f(b + c);

  return `M ${f(w - p + inset)} ${f(inset)} ` + `c ${A} 0 ${APB} 0 ${APBPC} ${D} ` + `a ${R} ${R} 0 0 1 ${ARC} ${ARC} ` + `c ${D} ${C} ${D} ${BPC} ${D} ${APBPC} ` + `L ${f(w + inset)} ${f(h - p + inset)} ` + `c 0 ${A} 0 ${APB} -${D} ${APBPC} ` + `a ${R} ${R} 0 0 1 -${ARC} ${ARC} ` + `c -${C} ${D} -${BPC} ${D} -${APBPC} ${D} ` + `L ${f(p + inset)} ${f(h + inset)} ` + `c -${A} 0 -${APB} 0 -${APBPC} -${D} ` + `a ${R} ${R} 0 0 1 -${ARC} -${ARC} ` + `c -${D} -${C} -${D} -${BPC} -${D} -${APBPC} ` + `L ${f(inset)} ${f(p + inset)} ` + `c 0 -${A} 0 -${APB} ${D} -${APBPC} ` + `a ${R} ${R} 0 0 1 ${ARC} -${ARC} ` + `c ${C} -${D} ${BPC} -${D} ${APBPC} -${D} Z`;
}

function useSquircle(radius) {
  const [node, setNode] = useState(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  useEffect(() => {
    if (!node) return undefined;

    const measure = () => {
      const w = node.offsetWidth;
      const h = node.offsetHeight;

      setBox((previous) => (previous.w === w && previous.h === h ? previous : { w, h }));
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(node);

    return () => observer.disconnect();
  }, [node]);

  const ready = box.w > 0 && box.h > 0;

  const style = {
    borderRadius: radius,
    clipPath: ready ? `path("${squirclePath(box.w, box.h, radius)}")` : undefined,
  };

  return { ref: setNode, box, style };
}

function SquircleStroke({ box, radius, width = 1, className = "" }) {
  if (box.w <= 0 || box.h <= 0) return null;

  return (
    <svg
      aria-hidden='true'
      className={`${styles.squircleStroke} ${className}`}
      viewBox={`0 0 ${box.w} ${box.h}`}
      fill='none'
    >
      <path
        d={squirclePath(box.w, box.h, radius, width / 2)}
        strokeWidth={width}
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Animated header text                                                       */
/* -------------------------------------------------------------------------- */

function WaveText({ text }) {
  return (
    <span className={styles.waveText}>
      <span className={styles.srOnly}>{text}</span>

      <span
        aria-hidden='true'
        className={styles.waveLetters}
      >
        {Array.from(text).map((character, index) => (
          <motion.span
            key={`${character}-${index}`}
            animate={{ opacity: [0.35, 1, 0.35] }}
            transition={{
              duration: 1.4,
              repeat: Infinity,
              delay: index * 0.05,
              ease: "easeInOut",
            }}
            className={styles.waveLetter}
          >
            {character === " " ? "\u00A0" : character}
          </motion.span>
        ))}
      </span>
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Progress status node                                                       */
/* -------------------------------------------------------------------------- */

function StatusNode({ state }) {
  return (
    <span className={styles.statusNode}>
      <AnimatePresence
        mode='wait'
        initial={false}
      >
        {state === "done" ? (
          <motion.span
            key='done'
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.3, opacity: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className={styles.doneNode}
          >
            <Check
              size={12}
              strokeWidth={3}
            />
          </motion.span>
        ) : state === "running" ? (
          <motion.span
            key='running'
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1, rotate: 360 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{
              rotate: {
                duration: 0.9,
                repeat: Infinity,
                ease: "linear",
              },
              default: { duration: 0.2, ease: EASE },
            }}
            className={styles.runningNode}
          />
        ) : (
          <motion.span
            key='pending'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE }}
            className={styles.pendingNode}
          />
        )}
      </AnimatePresence>
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Replay button                                                              */
/* -------------------------------------------------------------------------- */

function ReplayButton({ onClick, replays }) {
  const { ref, box, style } = useSquircle(8);

  return (
    <motion.button
      ref={ref}
      type='button'
      onClick={onClick}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      whileTap={{ scale: 0.94 }}
      transition={{
        opacity: { duration: 0.2, ease: EASE },
        scale: SPRING,
      }}
      aria-label='Replay steps'
      title='Replay'
      style={style}
      className={styles.replayButton}
    >
      <SquircleStroke
        box={box}
        radius={8}
        width={1.5}
        className={styles.focusStroke}
      />

      <motion.span
        key={replays}
        initial={{ rotate: 0 }}
        animate={{ rotate: -360 }}
        transition={{ duration: 0.6, ease: EASE }}
        className={styles.replayIcon}
      >
        <RotateCcw
          size={16}
          strokeWidth={2}
        />
      </motion.span>
    </motion.button>
  );
}

/* -------------------------------------------------------------------------- */
/* Result chips                                                               */
/* -------------------------------------------------------------------------- */

function ResultChip({ label, index }) {
  const { ref, style } = useSquircle(6);

  return (
    <motion.span
      ref={ref}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.22,
        ease: EASE,
        delay: 0.022 * index,
      }}
      style={style}
      className={styles.resultChip}
    >
      <span className={styles.resultAvatar}>{label.charAt(0).toUpperCase()}</span>
      {label}
    </motion.span>
  );
}

/* -------------------------------------------------------------------------- */
/* Main card                                                                  */
/* -------------------------------------------------------------------------- */

export default function Cards08Progress() {
  const uid = useId();
  const steps = DEFAULT_STEPS;

  const [open, setOpen] = useState(true);
  const [current, setCurrent] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [replays, setReplays] = useState(0);

  const running = current < steps.length;

  const { ref: cardRef, box: cardBox, style: cardStyle } = useSquircle(16);

  const { ref: toggleRef, box: toggleBox, style: toggleStyle } = useSquircle(8);

  const wasRunning = useRef(running);

  /* Advance through the steps */
  useEffect(() => {
    if (!running) return undefined;

    const timer = window.setTimeout(() => {
      setCurrent((value) => value + 1);
    }, 1300);

    return () => window.clearTimeout(timer);
  }, [current, running]);

  /* Elapsed time */
  useEffect(() => {
    if (!running) return undefined;

    const timer = window.setInterval(() => {
      setElapsed((value) => value + 1);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [running]);

  /* Replay */
  const replay = useCallback((event) => {
    event.stopPropagation();
    setReplays((value) => value + 1);
    setElapsed(0);
    setCurrent(0);
    setOpen(true);
  }, []);

  const swap = {
    initial: { y: 12, opacity: 0, filter: "blur(5px)" },
    animate: { y: 0, opacity: 1, filter: "blur(0px)" },
    exit: { y: -12, opacity: 0, filter: "blur(5px)" },
    transition: { duration: 0.48, ease: EASE },
  };

  return (
    <MotionConfig reducedMotion='user'>
      <div className={styles.stage}>
        <div
          ref={cardRef}
          style={cardStyle}
          className={styles.card}
        >
          <SquircleStroke
            box={cardBox}
            radius={16}
            className={styles.cardStroke}
          />

          {/* Header */}
          <div className={styles.header}>
            <button
              ref={toggleRef}
              type='button'
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls={`${uid}-steps`}
              style={toggleStyle}
              className={`${styles.headerToggle} ${running ? styles.headerToggleRunning : ""}`}
            >
              <SquircleStroke
                box={toggleBox}
                radius={8}
                width={1.5}
                className={styles.focusStroke}
              />

              <span className={styles.headerTextViewport}>
                <AnimatePresence
                  mode='popLayout'
                  initial={false}
                >
                  {running ? (
                    <motion.span
                      key='running'
                      {...swap}
                      className={styles.runningLabel}
                    >
                      <WaveText text='Researching your question' />
                    </motion.span>
                  ) : (
                    <motion.span
                      key='done'
                      {...swap}
                      className={styles.completedLabel}
                    >
                      Completed {steps.length} steps
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>

              <span className={styles.elapsed}>{elapsed}s</span>

              <motion.span
                animate={{ rotate: open ? 180 : 0 }}
                transition={SPRING}
                className={styles.chevron}
              >
                <ChevronDown
                  size={16}
                  strokeWidth={2.2}
                />
              </motion.span>
            </button>

            <AnimatePresence initial={false}>
              {!running && (
                <ReplayButton
                  key='replay'
                  onClick={replay}
                  replays={replays}
                />
              )}
            </AnimatePresence>
          </div>

          {/* Steps */}
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                key='steps'
                id={`${uid}-steps`}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.32, ease: EASE }}
                className={styles.stepsContainer}
              >
                <ol className={styles.stepsList}>
                  {steps.map((step, index) => {
                    const state = index < current ? "done" : index === current ? "running" : "pending";

                    const Icon = KIND_ICON[step.kind];
                    const isLast = index === steps.length - 1;

                    return (
                      <li
                        key={`${step.title}-${index}`}
                        className={styles.step}
                      >
                        {!isLast && (
                          <span className={styles.rail}>
                            <motion.span
                              initial={false}
                              animate={{
                                scaleY: index < current ? 1 : 0,
                              }}
                              transition={{ duration: 0.5, ease: EASE }}
                              className={styles.railFill}
                            />
                          </span>
                        )}

                        <StatusNode state={state} />

                        <motion.div
                          animate={{
                            opacity: state === "pending" ? 0.45 : 1,
                          }}
                          transition={{ duration: 0.24, ease: EASE }}
                          className={styles.stepContent}
                        >
                          <span className={styles.stepTitle}>
                            <Icon
                              size={16}
                              strokeWidth={2}
                              className={styles.stepIcon}
                            />
                            {step.title}
                          </span>

                          {step.detail && <span className={styles.stepDetail}>{step.detail}</span>}

                          <AnimatePresence initial={false}>
                            {state === "done" && step.results && step.results.length > 0 && (
                              <motion.span
                                key='results'
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{
                                  duration: 0.28,
                                  ease: EASE,
                                }}
                                className={styles.results}
                              >
                                {step.results.map((result, resultIndex) => (
                                  <ResultChip
                                    key={result}
                                    label={result}
                                    index={resultIndex}
                                  />
                                ))}
                              </motion.span>
                            )}
                          </AnimatePresence>
                        </motion.div>
                      </li>
                    );
                  })}
                </ol>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
