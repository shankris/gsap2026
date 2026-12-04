"use client";

// src/demos/button-07/components/CopyButton.jsx

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import styles from "./CopyButton.module.css";

export default function CopyButton({ value, label = "Copy", copiedLabel = "Copied", onCopy, onError, disabled = false }) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timeoutRef.current);
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);

      setCopied(true);
      onCopy?.(value);

      clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      onError?.(error);
      console.error("Copy failed:", error);
    }
  }

  return (
    <button
      type='button'
      className={`${styles.button} ${copied ? styles.copied : ""}`}
      onClick={handleCopy}
      disabled={disabled}
      aria-label={copied ? copiedLabel : label}
    >
      <span className={styles.icon}>
        <Copy
          className={styles.copyIcon}
          size={15}
        />
        <Check
          className={styles.checkIcon}
          size={15}
        />
      </span>

      <span className={styles.label}>
        <span
          className={styles.labelSizer}
          aria-hidden='true'
        >
          {label.length > copiedLabel.length ? label : copiedLabel}
        </span>
        <span className={styles.labelText}>{copied ? copiedLabel : label}</span>
      </span>
    </button>
  );
}
