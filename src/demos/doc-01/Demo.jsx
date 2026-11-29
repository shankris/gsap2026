/* src/demos/doc-01/Demo.jsx */
"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import styles from "./Demo.module.css";
import { Forward, Bookmark, Archive, Check, X, MoreVertical } from "lucide-react";

function PdfDocIcon() {
  return (
    <svg
      className={styles.pdfIcon}
      width='32'
      height='40'
      viewBox='0 0 32 40'
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
      aria-hidden='true'
    >
      <path
        d='M5.69462 0H20L32 12V34.7926C32 37.6712 29.5088 40 26.4403 40H5.57031C2.49114 40 0 37.6712 0 34.7926V5.20738C0 2.32883 2.61539 0 5.69462 0Z'
        fill='#D92D20'
      />
      <path
        d='M20.0257 8.16V0L32 12H24.0171C20.4248 12 19.8594 9.44 20.0257 8.16Z'
        fill='white'
        fillOpacity='0.3'
      />
      <text
        x='16'
        y='31'
        textAnchor='middle'
        fill='white'
        fontSize='9'
        fontWeight='bold'
        fontFamily='Inter, sans-serif'
        letterSpacing='0.05em'
      >
        PDF
      </text>
    </svg>
  );
}

const springTransition = {
  type: "spring",
  stiffness: 320,
  damping: 28,
  mass: 0.8,
};

export default function Demo({ fileName = "Project-Overview.pdf", fileSize = "202.5 KB", dateAdded = "03 June 2026", onArchive, onForward }) {
  const [currentFrame, setCurrentFrame] = useState("Frame 1");
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);

  const isFrame1 = currentFrame === "Frame 1";
  const isFrame2 = currentFrame === "Frame 2";
  const isFrame3 = currentFrame === "Frame 3";
  const isFrame4 = currentFrame === "Frame 4";

  useEffect(() => {
    if (!downloadSuccess) return;

    const timer = window.setTimeout(() => {
      setDownloadSuccess(false);
    }, 1500);

    return () => window.clearTimeout(timer);
  }, [downloadSuccess]);

  const handleBookmark = (event) => {
    event.stopPropagation();
    setIsBookmarked((previous) => !previous);
  };

  const handleForward = (event) => {
    event.stopPropagation();
    onForward?.();
  };

  const handleArchive = (event) => {
    event.stopPropagation();
    setCurrentFrame("Frame 3");
  };

  const handleConfirmArchive = (event) => {
    event.stopPropagation();
    setCurrentFrame("Frame 4");
    onArchive?.();
  };

  const handleConfirmDelete = (event) => {
    event.stopPropagation();
    setCurrentFrame("Frame 4");
    onDelete?.();
  };

  const handleCancelDelete = (event) => {
    event.stopPropagation();
    setCurrentFrame("Frame 2");
  };

  const handleReset = (event) => {
    event.stopPropagation();
    setCurrentFrame("Frame 1");
  };

  const toggleActions = (event) => {
    event.stopPropagation();

    if (isFrame1) setCurrentFrame("Frame 2");
    else if (isFrame2) setCurrentFrame("Frame 1");
    else if (isFrame3) setCurrentFrame("Frame 2");
  };

  return (
    <div className={styles.demo}>
      <motion.div
        className={styles.card}
        initial={false}
        animate={{
          backgroundColor: isFrame3 ? "#FFD8D8" : "#EEF1F4",
        }}
        transition={springTransition}
      >
        {/* Actions behind the sliding file panel */}
        <div className={styles.actionTrack}>
          <AnimatePresence
            mode='wait'
            initial={false}
          >
            {isFrame2 && (
              <motion.div
                key='file-actions'
                className={styles.actionButtons}
                initial={{ opacity: 0, scale: 0.85, filter: "blur(4px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.85, filter: "blur(4px)" }}
                transition={springTransition}
              >
                <button
                  type='button'
                  className={styles.actionButton}
                  onClick={handleForward}
                  title='Forward file'
                  aria-label='Forward file'
                >
                  <Forward />
                </button>

                <button
                  type='button'
                  className={`${styles.actionButton} ${isBookmarked ? styles.bookmarked : ""}`}
                  onClick={handleBookmark}
                  title={isBookmarked ? "Remove bookmark" : "Bookmark file"}
                  aria-label='Bookmark file'
                  aria-pressed={isBookmarked}
                >
                  <Bookmark fill={isBookmarked ? "currentColor" : "none"} />
                </button>

                <button
                  type='button'
                  className={styles.actionButton}
                  onClick={handleArchive}
                  title='Archive file'
                  aria-label='Archive file'
                >
                  <Archive />
                </button>
              </motion.div>
            )}

            {isFrame3 && (
              <motion.div
                key='confirm-actions'
                className={styles.actionButtons}
                initial={{ opacity: 0, scale: 0.85, filter: "blur(4px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.85, filter: "blur(4px)" }}
                transition={springTransition}
              >
                <button
                  type='button'
                  className={styles.actionButton}
                  onClick={handleConfirmDelete}
                  title='Confirm delete'
                  aria-label='Confirm delete'
                >
                  <CheckIcon />
                </button>

                <button
                  type='button'
                  className={styles.actionButton}
                  onClick={handleCancelDelete}
                  title='Cancel'
                  aria-label='Cancel delete'
                >
                  <CloseIcon />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Sliding file panel */}
        <motion.div
          className={styles.filePanel}
          initial={false}
          animate={{
            width: isFrame2 || isFrame3 ? "calc(100% - 140px)" : "100%",
            backgroundColor: isFrame4 ? "#FFD8D8" : "#FFFFFF",
            boxShadow: isFrame4 ? "none" : "0 1px 3px rgba(0,0,0,0.03)",
          }}
          transition={springTransition}
        >
          <AnimatePresence
            mode='wait'
            initial={false}
          >
            {isFrame4 ? (
              <motion.div
                key='deleted'
                className={styles.deletedBanner}
                initial={{ opacity: 0, scale: 0.96, filter: "blur(4px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.96, filter: "blur(4px)" }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                onClick={handleReset}
                role='button'
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    handleReset(event);
                  }
                }}
              >
                <p>{fileName} is deleted</p>
                <span>{fileSize}</span>
              </motion.div>
            ) : (
              <motion.div
                key='file-content'
                className={styles.fileContent}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <div className={styles.fileInfo}>
                  <PdfDocIcon />

                  <div className={styles.fileText}>
                    <AnimatePresence
                      mode='wait'
                      initial={false}
                    >
                      {isFrame3 ? (
                        <motion.div
                          key='confirm-title'
                          className={styles.fileTextContent}
                          initial={{ opacity: 0, y: 3, filter: "blur(3px)" }}
                          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                          exit={{ opacity: 0, y: -3, filter: "blur(3px)" }}
                          transition={{ duration: 0.16, ease: "easeOut" }}
                        >
                          <p className={styles.fileName}>Delete PDF?</p>
                          <span className={styles.metadata}>{fileName}</span>
                        </motion.div>
                      ) : (
                        <motion.div
                          key='default-title'
                          className={styles.fileTextContent}
                          initial={{ opacity: 0, y: 3, filter: "blur(3px)" }}
                          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                          exit={{ opacity: 0, y: -3, filter: "blur(3px)" }}
                          transition={{ duration: 0.16, ease: "easeOut" }}
                        >
                          <p className={styles.fileName}>{fileName}</p>

                          <div className={styles.metadataRow}>
                            <span className={styles.metadata}>{dateAdded}</span>
                            <span className={styles.metadataDot} />
                            <span className={styles.metadata}>{fileSize}</span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <button
                  type='button'
                  className={styles.moreButton}
                  onClick={toggleActions}
                  title={isFrame1 ? "Show actions" : "Hide actions"}
                  aria-label='More options'
                >
                  <MoreVertical
                    size={20}
                    strokeWidth={1.7}
                  />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </div>
  );
}
