/* src/demos/pagination-01/Demo.jsx */
"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, MoreHorizontal } from "lucide-react";
import styles from "./Demo.module.css";

const TOTAL_PAGES = 5;

export default function Pagination01() {
  const [page, setPage] = useState(2);

  function goToPage(nextPage) {
    setPage(Math.min(Math.max(nextPage, 1), TOTAL_PAGES));
  }

  return (
    <div className={styles.demo}>
      <nav
        className={styles.pagination}
        aria-label='Pagination'
      >
        <button
          type='button'
          className={`${styles.navButton} ${styles.previous}`}
          onClick={() => goToPage(page - 1)}
          disabled={page === 1}
          aria-label='Go to previous page'
        >
          <ArrowLeft
            size={16}
            strokeWidth={1.8}
          />
          <span>Previous</span>
        </button>

        <div className={styles.pageList}>
          {Array.from({ length: TOTAL_PAGES }, (_, index) => {
            const pageNumber = index + 1;
            const isActive = page === pageNumber;

            return (
              <button
                key={pageNumber}
                type='button'
                className={`${styles.pageButton} ${isActive ? styles.active : ""}`}
                onClick={() => goToPage(pageNumber)}
                aria-label={`Page ${pageNumber}`}
                aria-current={isActive ? "page" : undefined}
              >
                {isActive && (
                  <motion.span
                    layoutId='pagination-active-outline'
                    className={styles.activeOutline}
                    transition={{
                      type: "spring",
                      stiffness: 400,
                      damping: 32,
                    }}
                  />
                )}

                <span className={styles.pageNumber}>{pageNumber}</span>
              </button>
            );
          })}
        </div>

        <span
          className={styles.ellipsis}
          aria-hidden='true'
        >
          <MoreHorizontal
            size={18}
            strokeWidth={1.8}
          />
        </span>

        <button
          type='button'
          className={`${styles.navButton} ${styles.next}`}
          onClick={() => goToPage(page + 1)}
          disabled={page === TOTAL_PAGES}
          aria-label='Go to next page'
        >
          <span>Next</span>
          <ArrowRight
            size={16}
            strokeWidth={1.8}
          />
        </button>
      </nav>

      <AnimatePresence mode='wait'>
        <motion.p
          key={page}
          className={styles.pageStatus}
          initial={{ opacity: 0, y: 5, filter: "blur(3px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -5, filter: "blur(3px)" }}
          transition={{ duration: 0.2 }}
        >
          Page {page} of {TOTAL_PAGES}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
