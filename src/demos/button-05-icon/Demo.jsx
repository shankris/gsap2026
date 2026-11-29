/* src/demos/button-04-icon/Demo.jsx */
"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Heart } from "lucide-react";
import styles from "./Demo.module.css";

const variants = ["default", "accent", "outline", "ghost"];
const sizes = ["sm", "default", "lg"];

const particles = Array.from({ length: 10 }, (_, index) => ({
  id: index,
  angle: index * 36,
  distance: 45 + (index % 2) * 20,
}));

function ParticleBurst({ reducedMotion }) {
  if (reducedMotion) return null;

  return (
    <span
      className={styles.particles}
      aria-hidden='true'
    >
      {particles.map((particle) => (
        <motion.span
          key={particle.id}
          className={styles.particle}
          initial={{
            x: 0,
            y: 0,
            opacity: 1,
            scale: 0,
          }}
          animate={{
            x: Math.cos((particle.angle * Math.PI) / 180) * particle.distance,
            y: Math.sin((particle.angle * Math.PI) / 180) * particle.distance,
            opacity: [1, 1, 0],
            scale: [0.5, 1.4, 0],
          }}
          transition={{
            duration: 0.85,
            ease: "easeOut",
          }}
        />
      ))}
    </span>
  );
}

export default function Demo() {
  const [liked, setLiked] = useState(false);
  const [variant, setVariant] = useState("outline");
  const [size, setSize] = useState("default");
  const [burstKey, setBurstKey] = useState(0);

  const reduce = useReducedMotion();

  function toggleLike() {
    const nextLiked = !liked;
    setLiked(nextLiked);

    if (nextLiked) {
      setBurstKey((key) => key + 1);
    }
  }

  return (
    <div className={styles.demo}>
      <div className={styles.playground}>
        <div className={styles.buttonStage}>
          <button
            type='button'
            className={`${styles.iconButton} ${styles[variant]} ${styles[size]}`}
            aria-label={liked ? "Unlike" : "Like"}
            aria-pressed={liked}
            onClick={toggleLike}
          >
            <motion.span
              className={styles.icon}
              initial={false}
              animate={{
                scale: reduce ? 1 : liked ? [1, 1.3, 1] : [1, 0.85, 1],
              }}
              transition={{
                duration: 0.4,
                times: [0, 0.4, 1],
                ease: ["easeOut", [0.34, 1.56, 0.64, 1]],
              }}
            >
              <Heart
                size={size === "sm" ? 15 : size === "lg" ? 19 : 17}
                strokeWidth={2}
                className={liked ? styles.likedHeart : styles.heart}
                fill={liked ? "currentColor" : "none"}
              />
            </motion.span>

            {liked && (
              <ParticleBurst
                key={burstKey}
                reducedMotion={reduce}
              />
            )}
          </button>
        </div>

        <div className={styles.controls}>
          <div className={styles.controlGroup}>
            <span className={styles.controlLabel}>Variant</span>
            <div className={styles.options}>
              {variants.map((item) => (
                <button
                  key={item}
                  type='button'
                  className={`${styles.option} ${variant === item ? styles.selected : ""}`}
                  onClick={() => setVariant(item)}
                  aria-pressed={variant === item}
                >
                  {item.charAt(0).toUpperCase() + item.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.controlGroup}>
            <span className={styles.controlLabel}>Size</span>
            <div className={styles.options}>
              {sizes.map((item) => (
                <button
                  key={item}
                  type='button'
                  className={`${styles.option} ${size === item ? styles.selected : ""}`}
                  onClick={() => setSize(item)}
                  aria-pressed={size === item}
                >
                  {item === "sm" ? "Small" : item === "lg" ? "Large" : "Default"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
