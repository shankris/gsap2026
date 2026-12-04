"use client";

// src/demos/textbox-01/components/FloatingLabelInput.jsx

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import styles from "./FloatingLabelInput.module.css";

const LIFT = {
  type: "spring",
  stiffness: 760,
  damping: 46,
  mass: 0.5,
};

export default function FloatingLabelInput({ label, value, defaultValue, onChange, onFocus, onBlur, hint, invalid = false, id, name, type = "text", autoComplete, inputMode, maxLength, required = false, disabled = false, readOnly = false, inputRef, className = "" }) {
  const generatedId = useId();
  const fieldId = id || `${generatedId}-field`;
  const hintId = `${generatedId}-hint`;

  const internalRef = useRef(null);
  const controlled = value !== undefined;

  const [focused, setFocused] = useState(false);
  const [length, setLength] = useState((value ?? defaultValue ?? "").length);

  const reducedMotion = useReducedMotion();
  const raised = focused || length > 0;

  useEffect(() => {
    if (controlled) {
      setLength(value.length);
    }
  }, [controlled, value]);

  useEffect(() => {
    const input = internalRef.current;

    if (!input || controlled) return;

    const updateLength = () => {
      setLength(input.value.length);
    };

    input.addEventListener("input", updateLength);
    input.addEventListener("change", updateLength);

    return () => {
      input.removeEventListener("input", updateLength);
      input.removeEventListener("change", updateLength);
    };
  }, [controlled]);

  useEffect(() => {
    if (disabled) setFocused(false);
  }, [disabled]);

  const attachRef = useCallback(
    (node) => {
      internalRef.current = node;

      if (typeof inputRef === "function") {
        inputRef(node);
      } else if (inputRef) {
        inputRef.current = node;
      }
    },
    [inputRef],
  );

  function handleChange(event) {
    setLength(event.currentTarget.value.length);
    onChange?.(event.currentTarget.value, event);
  }

  function handleFocus() {
    setFocused(true);
    onFocus?.();
  }

  function handleBlur() {
    setFocused(false);
    onBlur?.();
  }

  return (
    <div className={`${styles.wrapper} ${className}`}>
      <div className={`${styles.field} ${focused && !invalid ? styles.focused : ""} ${invalid ? styles.invalid : ""} ${disabled ? styles.disabled : ""}`}>
        <input
          ref={attachRef}
          id={fieldId}
          name={name}
          type={type}
          value={value}
          defaultValue={defaultValue}
          autoComplete={autoComplete}
          inputMode={inputMode}
          maxLength={maxLength}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          aria-required={required || undefined}
          aria-invalid={invalid || undefined}
          aria-describedby={hint ? hintId : undefined}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onChange={handleChange}
          className={styles.input}
        />

        <motion.label
          htmlFor={fieldId}
          className={`${styles.label} ${invalid ? styles.labelInvalid : ""} ${raised ? styles.labelRaised : ""}`}
          animate={{
            y: raised ? -32 : 0,
            x: raised ? -12 : 0,
            scale: raised ? 0.92 : 1,
          }}
          transition={reducedMotion ? { duration: 0 } : LIFT}
        >
          {label}
          {required && (
            <span
              className={styles.asterisk}
              aria-hidden='true'
            >
              *
            </span>
          )}
        </motion.label>
      </div>

      <div className={styles.meta}>
        <p
          id={hint ? hintId : undefined}
          className={`${styles.hint} ${invalid ? styles.hintInvalid : ""}`}
        >
          {hint || ""}
        </p>

        {maxLength !== undefined && (
          <span
            className={styles.counter}
            aria-hidden='true'
          >
            <span className={styles.counterSizer}>
              {maxLength} / {maxLength}
            </span>
            <span className={styles.counterValue}>
              {length} / {maxLength}
            </span>
          </span>
        )}
      </div>
    </div>
  );
}
