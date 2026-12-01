/* src/demos/accordion-12-faq/Demo.jsx */
"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronUp } from "lucide-react";
import styles from "./Demo.module.css";

const ITEMS = [
  {
    value: "shipping",
    question: "What are your shipping options?",
    answer: "We offer standard (5-7 days), express (2-3 days), and overnight shipping. Free shipping on international orders.",
  },
  {
    value: "returns",
    question: "What is your return policy?",
    answer: "Returns accepted within 30 days. Items must be unused and in original packaging. Refunds processed within 5-7 business days.",
  },
  {
    value: "support",
    question: "How can I contact customer support?",
    answer: "Reach us via email, live chat, or phone. We respond within 24 hours during business days.",
  },
  {
    value: "payment",
    question: "What payment methods do you accept?",
    answer: "We accept major credit and debit cards, PayPal, and other supported digital payment methods. All payments are processed securely.",
  },
  {
    value: "tracking",
    question: "How can I track my order?",
    answer: "Once your order ships, we will email you a tracking number. You can use it to follow your package through the carrier's website.",
  },
  {
    value: "cancellation",
    question: "Can I cancel or modify my order?",
    answer: "You can request a cancellation or change within a few hours of placing your order. Once an order has shipped, it can no longer be modified.",
  },
  {
    value: "international",
    question: "Do you ship internationally?",
    answer: "Yes, we ship to selected countries worldwide. Delivery times, shipping costs, and any applicable customs fees vary by destination.",
  },
];

export default function Accordion12Faq({ multiple = false }) {
  const [openItems, setOpenItems] = useState(["shipping"]);

  const toggleItem = (value) => {
    setOpenItems((current) => {
      const isOpen = current.includes(value);

      if (isOpen) {
        return current.filter((item) => item !== value);
      }

      return multiple ? [...current, value] : [value];
    });
  };

  return (
    <div className={styles.stage}>
      <div className={styles.accordion}>
        {ITEMS.map((item) => {
          const isOpen = openItems.includes(item.value);
          const contentId = `accordion-${item.value}`;

          return (
            <div
              className={styles.item}
              key={item.value}
            >
              <h3 className={styles.heading}>
                <button
                  type='button'
                  className={styles.trigger}
                  aria-expanded={isOpen}
                  aria-controls={contentId}
                  onClick={() => toggleItem(item.value)}
                >
                  <span>{item.question}</span>

                  <ChevronUp
                    size={16}
                    strokeWidth={2}
                    className={`${styles.arrow} ${isOpen ? styles.arrowOpen : ""}`}
                  />
                </button>
              </h3>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={contentId}
                    className={styles.panel}
                    key='content'
                    initial={{ height: 0 }}
                    animate={{ height: "auto" }}
                    exit={{ height: 0 }}
                    transition={{
                      duration: 0.35,
                      ease: [0.215, 0.61, 0.355, 1],
                    }}
                  >
                    <div className={styles.content}>{item.answer}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
