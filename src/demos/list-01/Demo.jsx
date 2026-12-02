/* src/demos/list-01/Demo.jsx */
"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useReducedMotion } from "motion/react";
import { Check, ChevronDown, Cloud, Globe, LoaderCircle, Mail, Server, Zap } from "lucide-react";
import styles from "./Demo.module.css";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "soon", label: "Due soon" },
  { id: "autopay", label: "Autopay" },
];

const SOON_DAYS = 6;

const SUBSCRIPTIONS = [
  {
    id: "hosting",
    name: "Cloud hosting",
    amount: 48,
    dueInDays: 2,
    autopay: true,
    icon: Server,
  },
  {
    id: "domain",
    name: "Domain renewal",
    amount: 14.99,
    dueInDays: 5,
    autopay: false,
    icon: Globe,
  },
  {
    id: "email",
    name: "Email delivery",
    amount: 29,
    dueInDays: 11,
    autopay: true,
    icon: Mail,
  },
  {
    id: "storage",
    name: "Object storage",
    amount: 18.4,
    dueInDays: 16,
    autopay: false,
    icon: Cloud,
  },
  {
    id: "analytics",
    name: "Analytics",
    amount: 79,
    dueInDays: 23,
    autopay: false,
    icon: Zap,
  },
];

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const dueLabel = (days) => {
  if (days <= 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `Due in ${days} days`;
};

function AnimatedNumber({ value }) {
  const [displayValue, setDisplayValue] = useState(value);
  const previousValue = useRef(value);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) {
      setDisplayValue(value);
      previousValue.current = value;
      return;
    }

    const controls = animate(previousValue.current, value, {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplayValue(latest),
    });

    previousValue.current = value;

    return () => controls.stop();
  }, [value, reduceMotion]);

  return <span className={styles.totalNumber}>{money.format(displayValue)}</span>;
}

function PaymentRow({ item, status, onPay, index }) {
  const Icon = item.icon;
  const paying = status === "paying";
  const paid = status === "paid";
  const failed = status === "failed";
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      layout
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              y: 18,
              filter: "blur(7px)",
            }
      }
      animate={{
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
      }}
      exit={
        reduceMotion
          ? { opacity: 0 }
          : {
              opacity: 0,
              y: -6,
              filter: "blur(4px)",
            }
      }
      transition={{
        opacity: { duration: 0.35, delay: index * 0.07 },
        y: {
          duration: 0.5,
          delay: index * 0.07,
          ease: [0.22, 1, 0.36, 1],
        },
        filter: { duration: 0.4, delay: index * 0.07 },
        layout: {
          duration: 0.4,
          ease: [0.22, 1, 0.36, 1],
        },
      }}
      className={`${styles.paymentRow} ${paying || failed ? styles.rowMuted : ""}`}
    >
      <span
        className={`${styles.rowIcon} ${failed ? styles.iconFailed : paid ? styles.iconPaid : ""}`}
        aria-hidden='true'
      >
        <Icon
          size={19}
          strokeWidth={1.8}
        />
      </span>

      <div className={styles.rowContent}>
        <p className={styles.rowName}>{item.name}</p>

        <div className={styles.rowMeta}>
          {failed ? (
            <span className={styles.failedLabel}>Payment failed</span>
          ) : paid ? (
            <span className={styles.paidLabel}>Paid</span>
          ) : item.dueInDays <= SOON_DAYS ? (
            <span className={styles.soonLabel}>
              <span className={styles.soonDot}>
                <span />
              </span>
              {dueLabel(item.dueInDays)}
            </span>
          ) : (
            <span className={styles.dueLabel}>{dueLabel(item.dueInDays)}</span>
          )}

          {item.autopay && !paid && <span className={styles.autopayLabel}>Autopay</span>}
        </div>
      </div>

      <div className={styles.rowAction}>
        {paid ? (
          <span className={styles.paidButton}>
            <Check
              size={15}
              strokeWidth={3}
            />
            Paid
          </span>
        ) : failed ? (
          <button
            type='button'
            className={styles.retryButton}
            onClick={onPay}
          >
            Retry
          </button>
        ) : (
          <>
            <span
              className={`${styles.amount} ${paying ? styles.amountHidden : ""}`}
              aria-hidden='true'
            >
              {money.format(item.amount)}
            </span>

            <button
              type='button'
              className={`${styles.payButton} ${paying ? styles.payVisible : ""}`}
              disabled={paying}
              aria-busy={paying}
              aria-label={`Pay ${item.name}, ${money.format(item.amount)}`}
              onClick={onPay}
            >
              {paying ? (
                <LoaderCircle
                  size={17}
                  className={styles.spinner}
                  aria-hidden='true'
                />
              ) : (
                "Pay"
              )}
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
}

function FilterMenu({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event) => {
      if (!menuRef.current?.contains(event.target) && !triggerRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    menuRef.current?.querySelector('[aria-checked="true"]')?.focus();

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleMenuKeyDown = (event) => {
    const items = Array.from(event.currentTarget.querySelectorAll('[role="menuitemradio"]'));

    const currentIndex = items.indexOf(document.activeElement);
    let nextIndex = -1;

    if (event.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % items.length;
    } else if (event.key === "ArrowUp") {
      nextIndex = (currentIndex - 1 + items.length) % items.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = items.length - 1;
    }

    if (nextIndex < 0) return;

    event.preventDefault();
    items[nextIndex]?.focus();
  };

  const selectFilter = (id) => {
    onChange(id);
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div className={styles.filterWrap}>
      <button
        ref={triggerRef}
        type='button'
        className={styles.filterTrigger}
        aria-haspopup='menu'
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" && !open) {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        {FILTERS.find((filter) => filter.id === value)?.label}

        <ChevronDown
          size={16}
          className={`${styles.chevron} ${open ? styles.chevronOpen : ""}`}
          aria-hidden='true'
        />
      </button>

      <div
        ref={menuRef}
        role='menu'
        aria-label='Filter payments'
        onKeyDown={handleMenuKeyDown}
        className={`${styles.filterMenu} ${open ? styles.menuOpen : ""}`}
        aria-hidden={!open}
        inert={!open}
      >
        {FILTERS.map((filter) => (
          <button
            key={filter.id}
            type='button'
            role='menuitemradio'
            aria-checked={filter.id === value}
            tabIndex={-1}
            className={styles.filterOption}
            onClick={() => selectFilter(filter.id)}
          >
            {filter.label}

            {filter.id === value && (
              <Check
                size={16}
                strokeWidth={2.5}
              />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function List01() {
  const [filter, setFilter] = useState("all");
  const [statuses, setStatuses] = useState({});
  const declined = useRef(new Set());

  const statusOf = (id) => statuses[id] ?? "idle";

  const total = SUBSCRIPTIONS.reduce((sum, item) => {
    return statusOf(item.id) === "paid" ? sum : sum + item.amount;
  }, 0);

  const visibleItems = SUBSCRIPTIONS.filter((item) => {
    if (filter === "soon") {
      return item.dueInDays <= SOON_DAYS;
    }

    if (filter === "autopay") {
      return item.autopay;
    }

    return true;
  });

  const payItem = async (item) => {
    if (statusOf(item.id) === "paying") return;

    setStatuses((current) => ({
      ...current,
      [item.id]: "paying",
    }));

    await new Promise((resolve) => setTimeout(resolve, 900));

    // Demo behavior: the first Domain renewal attempt fails.
    if (item.id === "domain" && !declined.current.has(item.id)) {
      declined.current.add(item.id);

      setStatuses((current) => ({
        ...current,
        [item.id]: "failed",
      }));

      return;
    }

    setStatuses((current) => ({
      ...current,
      [item.id]: "paid",
    }));
  };

  return (
    <div className={styles.demo}>
      <div className={styles.header}>
        <div>
          <p className={styles.heading}>Coming up</p>
          <AnimatedNumber value={total} />
        </div>

        <FilterMenu
          value={filter}
          onChange={setFilter}
        />
      </div>

      <div className={styles.list}>
        <AnimatePresence mode='popLayout'>
          {visibleItems.map((item, index) => (
            <PaymentRow
              key={item.id}
              item={item}
              status={statusOf(item.id)}
              onPay={() => payItem(item)}
              index={index}
            />
          ))}
        </AnimatePresence>
      </div>
      <p className={styles.instruction}>Hover over an item and click Pay</p>
    </div>
  );
}
