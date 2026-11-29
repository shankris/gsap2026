/* src/demos/star-01-github/Demo.jsx */
"use client";

import { useEffect, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { Star } from "lucide-react";
import styles from "./Demo.module.css";

const initialStars = 3200;

const particles = Array.from({ length: 12 }, (_, index) => ({
  id: index,
  angle: index * 30,
  distance: 42 + (index % 3) * 12,
}));

function StarParticles({ burstKey, reducedMotion }) {
  if (reducedMotion) return null;

  return (
    <span
      className={styles.particles}
      aria-hidden='true'
    >
      {particles.map((particle) => (
        <motion.span
          key={`${burstKey}-${particle.id}`}
          className={styles.particle}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0 }}
          animate={{
            x: Math.cos((particle.angle * Math.PI) / 180) * particle.distance,
            y: Math.sin((particle.angle * Math.PI) / 180) * particle.distance,
            opacity: [1, 1, 0],
            scale: [0, 1.2, 0],
          }}
          transition={{
            duration: 0.8,
            ease: [0.16, 1, 0.3, 1],
          }}
          style={{
            width: particle.id % 3 === 0 ? 5 : 4,
            height: particle.id % 3 === 0 ? 5 : 4,
          }}
        />
      ))}
    </span>
  );
}

function StarCount({ value }) {
  const count = useMotionValue(value);
  const rounded = useTransform(count, (latest) => Math.round(latest).toLocaleString("en-US"));

  useEffect(() => {
    const controls = animate(count, value, {
      duration: 0.65,
      ease: [0.16, 1, 0.3, 1],
    });

    return () => controls.stop();
  }, [count, value]);

  return <motion.span>{rounded}</motion.span>;
}

export default function Star01Github() {
  const [starred, setStarred] = useState(false);
  const [starCount, setStarCount] = useState(initialStars);
  const [burstKey, setBurstKey] = useState(0);

  const reduce = useReducedMotion();

  function toggleStar() {
    const nextStarred = !starred;

    setStarred(nextStarred);
    setStarCount((count) => count + (nextStarred ? 1 : -1));

    if (nextStarred) {
      setBurstKey((key) => key + 1);
    }
  }

  return (
    <div className={styles.demo}>
      <div className={styles.playground}>
        <div className={styles.repository}>
          <svg
            className={styles.githubLogo}
            viewBox='0 0 24 24'
            fill='currentColor'
            aria-hidden='true'
          >
            <path d='M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.67-3.76-1.32-3.76-1.32-.5-1.29-1.24-1.63-1.24-1.63-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 .1.76 2.01 3.62 1.4.1-.72.39-1.2.7-1.48-2.48-.28-5.09-1.24-5.09-5.52 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.15a10.6 10.6 0 0 1 5.56 0c2.12-1.45 3.05-1.15 3.05-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3 0 4.29-2.62 5.24-5.11 5.51.4.35.76 1.03.76 2.08v3.09c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z' />
          </svg>

          <div className={styles.repositoryInfo}>
            <span className={styles.eyebrow}>GITHUB REPOSITORY</span>
            <div className={styles.repositoryName}>
              <span>shankris</span>
              <span className={styles.slash}>/</span>
              <strong>UI Toolbox</strong>
            </div>
          </div>
        </div>

        <div className={styles.starRow}>
          <span className={styles.starLabel}>Stars</span>

          <button
            type='button'
            className={`${styles.starButton} ${starred ? styles.starred : ""}`}
            onClick={toggleStar}
            aria-label={starred ? "Unstar repository" : "Star repository"}
            aria-pressed={starred}
          >
            <span className={styles.count}>
              <StarCount value={starCount} />
            </span>

            <span className={styles.starIconWrap}>
              <motion.span
                className={styles.starIcon}
                initial={false}
                animate={{
                  scale: reduce ? 1 : starred ? [1, 1.35, 1] : 1,
                  rotate: reduce ? 0 : starred ? [0, -15, 10, 0] : 0,
                }}
                transition={{
                  duration: 0.5,
                  ease: [0.34, 1.56, 0.64, 1],
                }}
              >
                <Star
                  size={18}
                  strokeWidth={2}
                  fill={starred ? "currentColor" : "#d4d4d8"}
                  className={styles.starSvg}
                />
              </motion.span>

              {starred && (
                <StarParticles
                  key={burstKey}
                  burstKey={burstKey}
                  reducedMotion={reduce}
                />
              )}
            </span>
          </button>
        </div>

        <span className={styles.hint}>Click the star to support this repository</span>
      </div>
    </div>
  );
}
