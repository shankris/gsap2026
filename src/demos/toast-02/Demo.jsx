"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import styles from "./Demo.module.css";

const ToastContext = createContext(null);

const typeConfig = {
  success: {
    icon: CheckCircle2,
    iconClass: "success",
    glowColor: "success",
  },
  error: {
    icon: AlertCircle,
    iconClass: "error",
    glowColor: "error",
  },
  warning: {
    icon: AlertTriangle,
    iconClass: "warning",
    glowColor: "warning",
  },
  info: {
    icon: Info,
    iconClass: "info",
    glowColor: "info",
  },
  default: {
    icon: Info,
    iconClass: "default",
    glowColor: "default",
  },
};

function ToastItem({ item, variant, onClose }) {
  const toastRef = useRef(null);
  const timerRef = useRef(null);
  const remainingRef = useRef(item.duration);
  const startTimeRef = useRef(null);
  const closingRef = useRef(false);
  const [hovered, setHovered] = useState(false);

  const type = item.type || "default";
  const config = typeConfig[type] || typeConfig.default;
  const Icon = config.icon;

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (startTimeRef.current !== null) {
      remainingRef.current -= Date.now() - startTimeRef.current;
      startTimeRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    if (closingRef.current || timerRef.current) return;

    if (remainingRef.current <= 0) {
      onClose(item.id);
      return;
    }

    startTimeRef.current = Date.now();

    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      startTimeRef.current = null;
      onClose(item.id);
    }, remainingRef.current);
  }, [item.id, onClose]);

  useEffect(() => {
    const element = toastRef.current;

    if (!element) return;

    const animation = element.animate(
      [
        {
          opacity: 0,
          transform: "translateY(30px) scale(0.96)",
        },
        {
          opacity: 1,
          transform: "translateY(0) scale(1)",
        },
      ],
      {
        duration: 400,
        easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
        fill: "both",
      },
    );

    if (!hovered) {
      startTimer();
    }

    return () => {
      animation.cancel();
      clearTimer();
    };
  }, []);

  useEffect(() => {
    if (hovered) {
      clearTimer();
    } else {
      startTimer();
    }

    return clearTimer;
  }, [hovered, clearTimer, startTimer]);

  const handleClose = () => {
    if (closingRef.current) return;

    closingRef.current = true;
    clearTimer();

    const element = toastRef.current;

    if (!element) {
      onClose(item.id);
      return;
    }

    const animation = element.animate(
      [
        {
          opacity: 1,
          transform: "translateY(0) scale(1)",
        },
        {
          opacity: 0,
          transform: "translateY(20px) scale(0.96)",
        },
      ],
      {
        duration: 300,
        easing: "ease-in",
        fill: "forwards",
      },
    );

    animation.onfinish = () => onClose(item.id);
  };

  const variantClass = variant === "glow" ? `${styles.toastGlow} ${styles[`glow${config.glowColor}`]}` : variant === "glass" ? styles.toastGlass : "";
  return (
    <div
      ref={toastRef}
      className={`${styles.toast} ${styles[config.iconClass]} ${variantClass}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      role='status'
    >
      {Icon && (
        <Icon
          size={24}
          className={styles.toastIcon}
          aria-hidden='true'
        />
      )}

      <div className={styles.toastContent}>
        {item.title && <div className={styles.toastTitle}>{item.title}</div>}

        {item.description && <div className={styles.toastDescription}>{item.description}</div>}

        {item.action && (
          <button
            type='button'
            className={styles.toastAction}
            onClick={() => {
              item.action.onClick?.();
              handleClose();
            }}
          >
            {item.action.label}
          </button>
        )}
      </div>

      <button
        type='button'
        className={styles.closeButton}
        onClick={handleClose}
        aria-label='Dismiss notification'
      >
        <X size={16} />
      </button>
    </div>
  );
}

function ToastProvider({ children, position = "bottom-right", variant = "default" }) {
  const [items, setItems] = useState([]);

  const toast = useCallback((options) => {
    const id = Date.now() + Math.random();

    setItems((current) => [
      ...current,
      {
        id,
        duration: options.duration ?? 4000,
        ...options,
      },
    ]);
  }, []);

  const removeToast = useCallback((id) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}

      <div className={`${styles.toastContainer} ${styles[position]}`}>
        {items.map((item) => (
          <ToastItem
            key={item.id}
            item={item}
            variant={variant}
            onClose={removeToast}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }

  return context;
}

const types = [
  {
    type: "success",
    label: "Success",
    title: "Action completed",
    description: "Your file has been uploaded successfully.",
  },
  {
    type: "error",
    label: "Error",
    title: "Connection failed",
    description: "Could not connect to the database.",
  },
  {
    type: "warning",
    label: "Warning",
    title: "Storage almost full",
    description: "You've used 92% of your quota.",
  },
  {
    type: "info",
    label: "Info",
    title: "Update available",
    description: "A new version is ready to install.",
  },
  {
    type: "default",
    label: "Default",
    title: "Message sent",
    description: undefined,
  },
];

function Triggers() {
  const { toast } = useToast();

  return (
    <div className={styles.triggers}>
      <button
        type='button'
        className={`${styles.triggerButton} ${styles.triggerdefault}`}
        onClick={() =>
          toast({
            title: "Update available",
            description: "A new version of the app is ready to install.",
            type: "default",
            action: {
              label: "Install Now",
              onClick: () => console.log("Install now clicked"),
            },
          })
        }
      >
        Toast with action
      </button>

      {types.map((item) => (
        <button
          key={item.type}
          type='button'
          className={`${styles.triggerButton} ${styles[`trigger${item.type}`]}`}
          onClick={() =>
            toast({
              title: item.title,
              description: item.description,
              type: item.type,
            })
          }
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

function GlowTriggers() {
  const { toast } = useToast();

  return (
    <div className={styles.triggers}>
      {types.map((item) => (
        <button
          key={item.type}
          type='button'
          className={`${styles.triggerButton} ${styles[`trigger${item.type}`]}`}
          onClick={() =>
            toast({
              title: item.title,
              description: item.description,
              type: item.type,
            })
          }
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

function GlassTriggers() {
  const { toast } = useToast();

  return (
    <div className={styles.triggers}>
      {types.map((t) => (
        <button
          key={t.type}
          type='button'
          className={`${styles.triggerButton} ${styles[`trigger${t.type}`]}`}
          onClick={() =>
            toast({
              title: t.title,
              description: t.description,
              type: t.type,
            })
          }
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export default function Toast02() {
  return (
    <div className={styles.demo}>
      {/* Default Toasts */}
      <div className={styles.triggerSection}>
        <h3 className={styles.sectionTitle}>Default Toasts</h3>

        <ToastProvider
          position='bottom-right'
          variant='default'
        >
          <Triggers />
        </ToastProvider>
      </div>

      {/* Glow Toasts */}
      <div className={styles.triggerSection}>
        <h3 className={styles.sectionTitle}>Glow Toasts</h3>

        <ToastProvider
          position='bottom-right'
          variant='glow'
        >
          <GlowTriggers />
        </ToastProvider>
      </div>

      {/* Glass Toasts */}
      <div className={styles.triggerSection}>
        <h3 className={styles.sectionTitle}>Glass Toasts</h3>

        <ToastProvider
          position='bottom-right'
          variant='glass'
        >
          <GlassTriggers />
        </ToastProvider>
      </div>
    </div>
  );
}
