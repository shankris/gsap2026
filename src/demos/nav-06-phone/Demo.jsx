/* src/demos/nav-06-phone/Demo.jsx */
"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";
import { House, Search, Wallet, UserRound, Plus } from "lucide-react";
import styles from "./Demo.module.css";

const ITEMS = [
  { value: "home", label: "Home", Icon: House },
  { value: "search", label: "Search", Icon: Search },
  { value: "wallet", label: "Wallet", Icon: Wallet },
  { value: "profile", label: "Profile", Icon: UserRound },
];

const PAYMENTS = [
  { name: "Spotify", time: "08:12", amount: "€10.99" },
  { name: "Figma", time: "09:30", amount: "€15.00" },
  { name: "Uber", time: "12:42", amount: "€6.05" },
  { name: "Notion", time: "14:05", amount: "€8.00" },
  { name: "Airbnb", time: "17:03", amount: "€256.73" },
  { name: "Vercel", time: "18:21", amount: "€20.00" },
  { name: "Apple", time: "19:18", amount: "€2.99" },
  { name: "Dribbble", time: "20:47", amount: "€52.92" },
  { name: "Netflix", time: "21:15", amount: "€13.49" },
  { name: "Linear", time: "22:02", amount: "€8.00" },
];

export default function Nav06Phone({ scrollBehavior = "minimize", labels = "below", accessory = true }) {
  const [value, setValue] = useState("home");
  const [minimized, setMinimized] = useState(false);
  const [presses, setPresses] = useState(0);

  const scrollRef = useRef(null);
  const previousScroll = useRef(0);

  const handleScroll = (event) => {
    const currentScroll = event.currentTarget.scrollTop;
    const previous = previousScroll.current;

    if (scrollBehavior === "none") {
      setMinimized(false);
    } else if (currentScroll <= 0) {
      setMinimized(false);
    } else if (currentScroll > previous + 2) {
      setMinimized(true);
    } else if (currentScroll < previous - 2) {
      setMinimized(false);
    }

    previousScroll.current = currentScroll;
  };

  const isMinimized = scrollBehavior !== "none" && minimized;
  const isHidden = scrollBehavior === "hide" && isMinimized;

  return (
    <div className={styles.stage}>
      <div className={styles.phone}>
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className={styles.scrollArea}
        >
          <p className={styles.sectionHeading}>Today</p>

          <ul className={styles.paymentList}>
            {PAYMENTS.map((payment) => (
              <li
                key={payment.name}
                className={styles.payment}
              >
                <span className={styles.avatar}>{payment.name[0]}</span>

                <span className={styles.paymentInfo}>
                  <span className={styles.paymentName}>{payment.name}</span>
                  <span className={styles.paymentTime}>{payment.time}</span>
                </span>

                <span className={styles.amount}>{payment.amount}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.bottomFade} />

        <motion.div
          className={styles.navigationPosition}
          animate={{
            y: isHidden ? 100 : 0,
            opacity: isHidden ? 0 : 1,
          }}
          transition={{
            type: "spring",
            stiffness: 350,
            damping: 32,
          }}
          style={{
            pointerEvents: isHidden ? "none" : "auto",
          }}
        >
          <nav
            className={styles.navigation}
            aria-label='Main navigation'
          >
            <ul className={`${styles.navigationList} ${isMinimized ? styles.minimized : ""}`}>
              {ITEMS.map(({ value: item, label, Icon }) => {
                const active = value === item;

                return (
                  <li
                    key={item}
                    className={styles.navigationListItem}
                  >
                    {active && (
                      <motion.div
                        layoutId='nav06-highlight'
                        className={styles.highlight}
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                      />
                    )}

                    <button
                      type='button'
                      aria-label={label}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setValue(item)}
                      className={`${styles.navigationItem} ${active ? styles.active : ""} ${labels === "beside" ? styles.beside : ""}`}
                    >
                      <Icon
                        size={22}
                        strokeWidth={1.8}
                        className={styles.navigationIcon}
                      />

                      {labels !== "none" && (
                        <motion.span
                          className={`${labels === "beside" ? styles.sideLabel : styles.bottomLabel}`}
                          animate={{
                            opacity: isMinimized ? 0 : 1,
                            width: labels === "beside" && isMinimized ? 0 : "auto",
                            height: labels === "below" && isMinimized ? 0 : "auto",
                          }}
                          transition={{ duration: 0.18 }}
                        >
                          {label}
                        </motion.span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>

            {accessory && (
              <motion.button
                type='button'
                aria-label='New payment'
                onClick={() => setPresses((count) => count + 1)}
                className={styles.accessory}
                animate={{
                  width: isMinimized ? 48 : 62,
                  height: isMinimized ? 48 : 62,
                }}
                transition={{
                  type: "spring",
                  stiffness: 350,
                  damping: 30,
                }}
              >
                <motion.span
                  key={presses}
                  initial={{ rotate: -90, scale: 0.7 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <Plus
                    size={23}
                    strokeWidth={1.8}
                  />
                </motion.span>
              </motion.button>
            )}
          </nav>
        </motion.div>
      </div>
    </div>
  );
}
