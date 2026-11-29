/* src/demos/button-06-copy/Demo.jsx */
"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Copy } from "lucide-react";
import styles from "./Demo.module.css";

export default function Button06Copy() {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    return () => clearTimeout(timeoutRef.current);
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText("Hello world!");

      setCopied(true);

      clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error("Failed to copy text:", error);
    }
  }

  return (
    <div className={styles.demo}>
      <div className={styles.copyGroup}>
        <button
          type='button'
          className={styles.copyButton}
          onClick={handleCopy}
          aria-label={copied ? "Copied" : "Copy"}
          title={copied ? "Copied!" : "Copy"}
        >
          <AnimatePresence
            mode='wait'
            initial={false}
          >
            <motion.span
              key={copied ? "check" : "copy"}
              className={styles.icon}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.5, rotate: -45 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.5, rotate: 45 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
            >
              {copied ? (
                <Check
                  size={16}
                  strokeWidth={2}
                />
              ) : (
                <Copy
                  size={16}
                  strokeWidth={2}
                />
              )}
            </motion.span>
          </AnimatePresence>
        </button>

        <p
          className={styles.label}
          aria-live='polite'
        >
          {copied ? "Copied" : "Copy"}
        </p>
      </div>

      <p className={styles.note}>Clipboard access works only over HTTPS or on localhost.</p>
    </div>
  );
}
