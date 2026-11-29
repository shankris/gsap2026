/* src/demos/details-01/Demo.jsx */
"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, MapPin, Package, Truck } from "lucide-react";
import styles from "./Demo.module.css";

export default function Details01() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <main className={styles.demo}>
      <motion.section
        className={styles.card}
        layout
        transition={{
          layout: {
            duration: 0.4,
            ease: [0.22, 1, 0.36, 1],
          },
        }}
      >
        <div className={styles.header}>
          <div>
            <span className={styles.eyebrow}>ORDER SUMMARY</span>
            <h3>Order #4189</h3>
          </div>

          <button
            type='button'
            className={`${styles.toggleButton} ${isOpen ? styles.toggleActive : ""}`}
            onClick={() => setIsOpen((value) => !value)}
            aria-expanded={isOpen}
            aria-controls='order-details-panel'
            aria-label={isOpen ? "Hide order details" : "Show order details"}
          >
            <ChevronDown
              size={19}
              strokeWidth={1.8}
            />
          </button>
        </div>

        <div className={styles.statusRow}>
          <div className={styles.statusLabel}>
            <Truck
              size={15}
              strokeWidth={1.8}
            />
            <span>Status</span>
          </div>

          <span className={styles.status}>
            <span className={styles.statusDot} />
            Shipped
          </span>
        </div>

        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              id='order-details-panel'
              className={styles.details}
              key='order-details'
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{
                height: {
                  duration: 0.4,
                  ease: [0.22, 1, 0.36, 1],
                },
                opacity: {
                  duration: 0.22,
                  ease: "easeOut",
                },
              }}
            >
              <div className={styles.detailsInner}>
                <div className={styles.detailBlock}>
                  <div className={styles.detailHeading}>
                    <MapPin
                      size={15}
                      strokeWidth={1.8}
                    />
                    <h4>Shipping address</h4>
                  </div>

                  <p>100 Market St</p>
                  <p>San Francisco, CA 94105</p>
                  <p>United States</p>
                </div>

                <div className={styles.detailBlock}>
                  <div className={styles.detailHeading}>
                    <Package
                      size={15}
                      strokeWidth={1.8}
                    />
                    <h4>Items</h4>
                  </div>

                  <div className={styles.itemRow}>
                    <span>Studio Headphones</span>
                    <span className={styles.quantity}>× 2</span>
                  </div>
                </div>

                <div className={styles.detailFooter}>
                  <span>Order total</span>
                  <strong>$298.00</strong>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type='button'
          className={styles.bottomToggle}
          onClick={() => setIsOpen((value) => !value)}
          aria-expanded={isOpen}
          aria-controls='order-details-panel'
        >
          {isOpen ? "Show less" : "View order details"}
          <ChevronDown
            size={14}
            className={isOpen ? styles.rotated : ""}
          />
        </button>
      </motion.section>
    </main>
  );
}
