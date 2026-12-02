/* src/demos/users-06-guest-morph/Demo.jsx */
"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowDown, Check, Clock3, Mail, Plus, Send, X } from "lucide-react";
import styles from "./Demo.module.css";

const photo = (path) => `https://res.cloudinary.com/dodndg7ai/image/upload/f_webp,q_auto,w_120,h_120,c_fill/${path}`;

const INITIAL_GUESTS = [
  {
    id: "1",
    name: "Ana Watson",
    note: "Hosting",
    status: "going",
    avatar: photo("v1790145139/pexels-photo-1036623-1790145143487.jpg"),
  },
  {
    id: "2",
    name: "Tom Hardy",
    note: "Bringing a plus-one",
    status: "going",
    avatar: photo("v1790145142/pexels-photo-2043590-1790145143488.jpg"),
  },
  {
    id: "3",
    name: "Mara Jade",
    note: "Vegetarian",
    status: "going",
    avatar: photo("v1790145139/pexels-photo-1587009-1790145143488.jpg"),
  },
  {
    id: "4",
    name: "Leo Silva",
    note: "Might be late",
    status: "maybe",
    since: "12m",
    avatar: photo("v1790145139/pexels-photo-3775534-1790145143488.jpg"),
  },
  {
    id: "5",
    name: "June Carter",
    note: "Waiting on a flight",
    status: "maybe",
    since: "40m",
    avatar: photo("v1790082180/pexels-photo-1520760-1790082180553.jpg"),
  },
];

const INITIALS = (name) =>
  name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

function GuestAvatar({ guest, compact = false }) {
  return (
    <motion.div
      layoutId={`guest-avatar-${guest.id}`}
      className={`${styles.avatar} ${compact ? styles.compactAvatar : ""}`}
    >
      {guest.avatar ? (
        <img
          src={guest.avatar}
          alt=''
        />
      ) : (
        <span>{INITIALS(guest.name)}</span>
      )}
    </motion.div>
  );
}

function GuestRow({ guest, index, reduceMotion }) {
  return (
    <motion.div
      layout
      className={styles.guestRow}
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduceMotion ? undefined : { opacity: 0, x: -10 }}
      transition={{
        duration: reduceMotion ? 0 : 0.3,
        delay: reduceMotion ? 0 : index * 0.035,
      }}
    >
      <GuestAvatar guest={guest} />

      <div className={styles.guestInfo}>
        <span className={styles.guestName}>{guest.name}</span>
        <span className={styles.guestNote}>{guest.note}</span>
      </div>

      <div className={styles.guestMeta}>
        {guest.status === "going" && (
          <span className={styles.goingBadge}>
            <Check size={12} />
            Going
          </span>
        )}

        {guest.status === "maybe" && (
          <span className={styles.maybeBadge}>
            <Clock3 size={12} />
            {guest.since || "Maybe"}
          </span>
        )}

        {guest.status === "pending" && <span className={styles.pendingBadge}>Pending</span>}
      </div>
    </motion.div>
  );
}

function GuestGroup({ title, guests, count, reduceMotion, onCancel }) {
  if (!guests.length) return null;

  return (
    <motion.section
      layout
      className={styles.group}
    >
      <div className={styles.groupHeading}>
        <span>{title}</span>
        <span className={styles.groupCount}>{count}</span>
      </div>

      <div className={styles.guestList}>
        <AnimatePresence mode='popLayout'>
          {guests.map((guest, index) => (
            <motion.div
              layout
              key={guest.id}
              className={styles.rowWrapper}
            >
              <GuestRow
                guest={guest}
                index={index}
                reduceMotion={reduceMotion}
              />

              {guest.status === "pending" && (
                <button
                  type='button'
                  className={styles.cancelButton}
                  onClick={() => onCancel(guest.id)}
                  aria-label={`Cancel invitation for ${guest.name}`}
                  title='Cancel invitation'
                >
                  <X size={15} />
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}

export default function Demo() {
  const [guests, setGuests] = useState(INITIAL_GUESTS);
  const [expanded, setExpanded] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const inputRef = useRef(null);

  const reduceMotion = useReducedMotion();

  const going = guests.filter((guest) => guest.status === "going");
  const maybe = guests.filter((guest) => guest.status === "maybe");
  const pending = guests.filter((guest) => guest.status === "pending");

  const close = () => {
    setExpanded(false);
    setInviteOpen(false);
    setError("");
    setEmail("");
    triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!expanded) return;

    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        close();
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") close();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [expanded]);

  useEffect(() => {
    if (inviteOpen) {
      inputRef.current?.focus();
    }
  }, [inviteOpen]);

  const handleInvite = async (event) => {
    event.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    }

    const exists = guests.some((guest) => guest.email?.toLowerCase() === normalizedEmail);

    if (exists) {
      setError("This person has already been invited.");
      return;
    }

    setSending(true);
    setError("");

    try {
      console.log("Invited", normalizedEmail);

      const name = normalizedEmail
        .split("@")[0]
        .replace(/[._-]+/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());

      const newGuest = {
        id: `guest-${Date.now()}`,
        name,
        email: normalizedEmail,
        note: normalizedEmail,
        status: "pending",
        avatar: null,
      };

      setGuests((current) => [...current, newGuest]);
      setEmail("");
      setInviteOpen(false);
    } catch (err) {
      setError(err.message || "Unable to send invitation.");
    } finally {
      setSending(false);
    }
  };

  const cancelInvite = (id) => {
    setGuests((current) => current.filter((guest) => guest.id !== id));
  };

  return (
    <div className={styles.demo}>
      <div
        className={styles.stage}
        ref={containerRef}
      >
        <AnimatePresence
          mode='wait'
          initial={false}
        >
          {!expanded ? (
            <motion.button
              key='collapsed'
              ref={triggerRef}
              type='button'
              layoutId='guest-morph-shell'
              className={styles.pill}
              onClick={() => setExpanded(true)}
              aria-expanded={false}
              aria-label={`Launch Party, ${going.length} going`}
              whileHover={reduceMotion ? undefined : { y: -2 }}
              whileTap={reduceMotion ? undefined : { scale: 0.98 }}
            >
              <div className={styles.avatarStack}>
                {going.slice(0, 3).map((guest) => (
                  <GuestAvatar
                    key={guest.id}
                    guest={guest}
                    compact
                  />
                ))}

                {guests.length > 3 && <span className={styles.avatarOverflow}>+{guests.length - 3}</span>}
              </div>

              <div className={styles.pillText}>
                <span className={styles.pillTitle}>Launch Party</span>
                <span className={styles.pillCount}>{going.length} going</span>
              </div>

              <span className={styles.pillArrow}>
                <ArrowDown size={15} />
              </span>
            </motion.button>
          ) : (
            <motion.div
              key='expanded'
              layoutId='guest-morph-shell'
              className={styles.card}
              transition={{
                layout: {
                  type: "spring",
                  stiffness: 260,
                  damping: 27,
                },
              }}
            >
              <div className={styles.cardHeader}>
                <div>
                  <div className={styles.cardEyebrow}>EVENT GUESTS</div>
                  <h3>Launch party</h3>
                  <p>{guests.length} people on the guest list</p>
                </div>

                <button
                  type='button'
                  className={styles.closeButton}
                  onClick={close}
                  aria-label='Close guest list'
                >
                  <X size={18} />
                </button>
              </div>

              <div className={styles.summary}>
                <div className={styles.summaryAvatars}>
                  {going.slice(0, 4).map((guest) => (
                    <GuestAvatar
                      key={guest.id}
                      guest={guest}
                      compact
                    />
                  ))}
                </div>

                <div className={styles.summaryText}>
                  <strong>{going.length} confirmed</strong>
                  <span>
                    {maybe.length} maybe · {pending.length} pending
                  </span>
                </div>
              </div>

              <div className={styles.groups}>
                <GuestGroup
                  title='Going'
                  guests={going}
                  count={going.length}
                  reduceMotion={reduceMotion}
                  onCancel={cancelInvite}
                />

                <GuestGroup
                  title='Maybe'
                  guests={maybe}
                  count={maybe.length}
                  reduceMotion={reduceMotion}
                  onCancel={cancelInvite}
                />

                <GuestGroup
                  title='Pending invitations'
                  guests={pending}
                  count={pending.length}
                  reduceMotion={reduceMotion}
                  onCancel={cancelInvite}
                />
              </div>

              <div className={styles.inviteArea}>
                <AnimatePresence initial={false}>
                  {inviteOpen ? (
                    <motion.form
                      key='invite-form'
                      className={styles.inviteForm}
                      initial={reduceMotion ? false : { opacity: 0, height: 0, y: 8 }}
                      animate={{ opacity: 1, height: "auto", y: 0 }}
                      exit={reduceMotion ? undefined : { opacity: 0, height: 0, y: 8 }}
                      onSubmit={handleInvite}
                    >
                      <div className={styles.inputRow}>
                        <Mail size={16} />

                        <input
                          ref={inputRef}
                          id='guest-email'
                          type='email'
                          placeholder='name@example.com'
                          value={email}
                          onChange={(event) => {
                            setEmail(event.target.value);
                            setError("");
                          }}
                        />

                        <button
                          type='submit'
                          disabled={sending}
                          aria-label='Send invitation'
                        >
                          <Send size={16} />
                        </button>
                      </div>

                      {error && <p className={styles.error}>{error}</p>}
                    </motion.form>
                  ) : (
                    <motion.button
                      key='invite-button'
                      type='button'
                      className={styles.inviteButton}
                      onClick={() => setInviteOpen(true)}
                      initial={reduceMotion ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <Plus size={17} />
                      Invite someone
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
