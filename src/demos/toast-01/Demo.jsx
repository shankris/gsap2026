/* src/demos/toast-01/Demo.jsx */
"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, Check, CheckCircle, Info, LoaderCircle, X, XCircle } from "lucide-react";
import styles from "./Demo.module.css";

const TOAST_DURATION = 4500;

const TOAST_TYPES = {
  success: {
    icon: CheckCircle,
    title: "Event created",
    description: "Your event has been created successfully.",
  },
  info: {
    icon: Info,
    title: "New update available",
    description: "A new version is ready to install.",
  },
  warning: {
    icon: AlertTriangle,
    title: "Storage almost full",
    description: "You're running low on available storage.",
  },
  error: {
    icon: XCircle,
    title: "Something went wrong",
    description: "We couldn't complete your request.",
  },
  loading: {
    icon: LoaderCircle,
    title: "Processing request",
    description: "Please wait while we finish this operation.",
  },
};

function ToastItem({ toast, onClose, onAction, progressBar }) {
  const Icon = TOAST_TYPES[toast.type].icon;
  const isLoading = toast.type === "loading";

  useEffect(() => {
    if (isLoading) return;

    const timer = setTimeout(() => {
      onClose(toast.id);
    }, TOAST_DURATION);

    return () => clearTimeout(timer);
  }, [toast.id, isLoading, onClose]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 12, scale: 0.96 }}
      transition={{
        type: "spring",
        stiffness: 420,
        damping: 32,
      }}
      className={`${styles.toast} ${styles[toast.type]}`}
      role={toast.type === "error" ? "alert" : "status"}
    >
      <div className={styles.toastContent}>
        <div className={styles.iconWrapper}>
          <Icon
            size={19}
            strokeWidth={2}
            className={isLoading ? styles.spin : ""}
          />
        </div>

        <div className={styles.message}>
          <div className={styles.title}>{toast.title}</div>
          <div className={styles.description}>{toast.description}</div>
        </div>

        {toast.action && (
          <button
            type='button'
            className={styles.actionButton}
            onClick={() => {
              onAction?.(toast);
              onClose(toast.id);
            }}
          >
            {toast.action}
          </button>
        )}

        <button
          type='button'
          className={styles.closeButton}
          aria-label='Dismiss notification'
          onClick={() => onClose(toast.id)}
        >
          <X
            size={16}
            strokeWidth={1.8}
          />
        </button>
      </div>

      {progressBar && !isLoading && (
        <motion.div
          className={styles.progressTrack}
          initial={{ scaleX: 1 }}
          animate={{ scaleX: 0 }}
          transition={{
            duration: TOAST_DURATION / 1000,
            ease: "linear",
          }}
        />
      )}
    </motion.div>
  );
}

export default function Demo({ progressBar = true }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const removeToast = (id) => {
    setToasts((previous) => previous.filter((toast) => toast.id !== id));
  };

  const addToast = (type) => {
    const config = TOAST_TYPES[type];
    const id = ++nextId.current;

    const newToast = {
      id,
      type,
      title: config.title,
      description: config.description,
      action: type === "success" ? "Undo" : null,
    };

    setToasts((previous) => [...previous.slice(-3), newToast]);
  };

  const handleAction = (toast) => {
    // Demo action: replace the notification with an undo confirmation.
    addToast("info");
  };

  return (
    <div className={styles.demo}>
      <div className={styles.controls}>
        <div className={styles.heading}>
          <span className={styles.eyebrow}>NOTIFICATIONS</span>
          <h2>Toast playground</h2>
          <p>Choose a notification type to see it in action.</p>
        </div>

        <div className={styles.buttonGrid}>
          <button
            type='button'
            className={`${styles.demoButton} ${styles.successButton}`}
            onClick={() => addToast("success")}
          >
            <CheckCircle size={16} />
            Success
          </button>

          <button
            type='button'
            className={`${styles.demoButton} ${styles.infoButton}`}
            onClick={() => addToast("info")}
          >
            <Info size={16} />
            Info
          </button>

          <button
            type='button'
            className={`${styles.demoButton} ${styles.warningButton}`}
            onClick={() => addToast("warning")}
          >
            <AlertTriangle size={16} />
            Warning
          </button>

          <button
            type='button'
            className={`${styles.demoButton} ${styles.errorButton}`}
            onClick={() => addToast("error")}
          >
            <XCircle size={16} />
            Error
          </button>

          <button
            type='button'
            className={`${styles.demoButton} ${styles.loadingButton}`}
            onClick={() => addToast("loading")}
          >
            <LoaderCircle size={16} />
            Loading
          </button>
        </div>

        <button
          type='button'
          className={styles.clearButton}
          onClick={() => setToasts([])}
          disabled={toasts.length === 0}
        >
          <X size={14} />
          Clear notifications
        </button>
      </div>

      <div className={styles.toastViewport}>
        <AnimatePresence mode='popLayout'>
          {toasts.map((toast) => (
            <ToastItem
              key={toast.id}
              toast={toast}
              onClose={removeToast}
              onAction={handleAction}
              progressBar={progressBar}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
