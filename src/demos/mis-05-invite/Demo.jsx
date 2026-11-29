/* src/demos/mis-05-invite/Demo.jsx */
"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Mail, ArrowUpRight, RotateCcw } from "lucide-react";
import participantsData from "./data.json";
import styles from "./Demo.module.css";

const INITIAL_PARTICIPANTS = participantsData.initialParticipants;
const KNOWN_AVATARS = participantsData.knownAvatars;

const spring = {
  type: "spring",
  stiffness: 300,
  damping: 26,
  mass: 0.85,
};

const colorClasses = [styles.colorOne, styles.colorTwo, styles.colorThree, styles.colorFour, styles.colorFive, styles.colorSix];

function getInitialsFromEmail(email) {
  const localPart = email.split("@")[0];
  const parts = localPart.split(/[._\-\s]+/).filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }

  if (localPart.length >= 2) {
    return localPart.slice(0, 2).toUpperCase();
  }

  return localPart.toUpperCase() || "U";
}

function getInitialsColor(email) {
  let hash = 0;

  for (let i = 0; i < email.length; i += 1) {
    hash = email.charCodeAt(i) + ((hash << 5) - hash);
  }

  return colorClasses[Math.abs(hash) % colorClasses.length];
}

function getNameFromEmail(email) {
  const localPart = email.split("@")[0];

  return localPart
    .split(/[._\-\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function ParticipantAvatar({ participant, isNew }) {
  const initials = participant.initials || getInitialsFromEmail(participant.email || participant.name);
  const colorClass = getInitialsColor(participant.email || participant.name);

  return (
    <motion.div
      layout
      initial={isNew ? { y: -48, scale: 0.6, opacity: 0 } : false}
      animate={{ y: 0, scale: 1, opacity: 1 }}
      exit={{ y: -20, scale: 0.7, opacity: 0 }}
      transition={spring}
      className={styles.avatar}
      title={participant.name}
    >
      {participant.avatar ? (
        <img
          src={participant.avatar}
          alt={participant.name}
          className={styles.avatarImage}
        />
      ) : (
        <span className={`${styles.avatarInitials} ${colorClass}`}>{initials}</span>
      )}
    </motion.div>
  );
}

export default function Mis05Invite() {
  const [participants, setParticipants] = useState(INITIAL_PARTICIPANTS);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [email, setEmail] = useState("");

  const inputRef = useRef(null);
  const containerRef = useRef(null);

  const isFull = participants.length >= 4;

  useEffect(() => {
    if (!isExpanded) return undefined;

    const timeout = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 80);

    return () => window.clearTimeout(timeout);
  }, [isExpanded]);

  useEffect(() => {
    if (!isExpanded || isSubmitting) return undefined;

    function handleOutsideClick(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsExpanded(false);
        setEmail("");
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
    };
  }, [isExpanded, isSubmitting]);

  function handleSend() {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || isSubmitting || !cleanEmail.includes("@")) return;

    const knownParticipant = KNOWN_AVATARS[cleanEmail];

    const newParticipant = {
      id: `invite-${Date.now()}`,
      email: cleanEmail,
      name: knownParticipant?.name || getNameFromEmail(cleanEmail),
      avatar: knownParticipant?.avatar || null,
      initials: getInitialsFromEmail(cleanEmail),
      isNew: true,
    };

    setIsSubmitting(true);
    setParticipants([newParticipant, ...INITIAL_PARTICIPANTS]);
    setIsExpanded(false);

    window.setTimeout(() => {
      setIsSubmitting(false);
      setEmail("");
    }, 600);
  }

  function handleKeyDown(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSend();
    }

    if (event.key === "Escape") {
      setIsExpanded(false);
      setEmail("");
    }
  }

  function handleReset() {
    if (isSubmitting) return;

    setParticipants(INITIAL_PARTICIPANTS);
    setIsExpanded(false);
    setEmail("");
  }

  return (
    <div className={styles.demo}>
      <div
        className={styles.inviteWidget}
        ref={containerRef}
      >
        <div className={styles.avatarStack}>
          <AnimatePresence initial={false}>
            {participants.map((participant, index) => (
              <ParticipantAvatar
                key={participant.id}
                participant={participant}
                isNew={index === 0 && participant.isNew}
              />
            ))}
          </AnimatePresence>
        </div>

        <motion.div
          className={styles.actionPill}
          animate={{
            width: isExpanded ? 291 : 94,
          }}
          transition={spring}
        >
          <AnimatePresence
            mode='wait'
            initial={false}
          >
            {!isExpanded ? (
              <motion.button
                key='invite'
                type='button'
                className={styles.inviteButton}
                onClick={() => {
                  if (!isFull && !isSubmitting) setIsExpanded(true);
                }}
                initial={{ opacity: 0, x: 10, filter: "blur(5px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, x: -10, filter: "blur(5px)" }}
                transition={{ duration: 0.2 }}
                disabled={isFull || isSubmitting}
              >
                <span>+ Invite</span>
              </motion.button>
            ) : (
              <motion.div
                key='input'
                className={styles.inputArea}
                initial={{ opacity: 0, x: 12, filter: "blur(5px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, x: -12, filter: "blur(5px)" }}
                transition={{ duration: 0.2 }}
              >
                <Mail
                  size={17}
                  strokeWidth={1.8}
                />

                <input
                  ref={inputRef}
                  type='email'
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder='Enter email address'
                  aria-label='Email address'
                  disabled={isSubmitting}
                />

                <button
                  type='button'
                  className={styles.sendButton}
                  onClick={handleSend}
                  disabled={!email.trim() || isSubmitting}
                  aria-label='Send invitation'
                >
                  <ArrowUpRight
                    size={18}
                    strokeWidth={2}
                  />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {isSubmitting && (
              <motion.div
                className={styles.submitSweep}
                initial={{ x: "-100%", opacity: 0 }}
                animate={{ x: "100%", opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 0.55,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      <AnimatePresence>
        {isFull && (
          <motion.button
            type='button'
            className={styles.resetButton}
            onClick={handleReset}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.25 }}
          >
            <RotateCcw size={12} />
            <span>4/4 members · Click to reset demo</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
