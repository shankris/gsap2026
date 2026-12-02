/* src/demos/widget-04-booking/Demo.jsx */
"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, CalendarDays, Check, Clock3, MapPin, RefreshCw } from "lucide-react";
import styles from "./Demo.module.css";

const SLOTS = [{ label: "9:00 AM" }, { label: "10:00 AM" }, { label: "11:00 AM", taken: true }, { label: "1:00 PM" }, { label: "2:00 PM" }, { label: "3:00 PM" }];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const formatMonth = (date) =>
  date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

const formatFullDate = (date) =>
  date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

function Calendar({ selectedDate, onSelect, reduceMotion }) {
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const calendarDays = useMemo(() => {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    return [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, index) => index + 1)];
  }, [visibleMonth]);

  const changeMonth = (direction) => {
    setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() + direction, 1));
  };

  const isSelected = (day) => selectedDate && selectedDate.getFullYear() === visibleMonth.getFullYear() && selectedDate.getMonth() === visibleMonth.getMonth() && selectedDate.getDate() === day;

  return (
    <div className={styles.calendar}>
      <div className={styles.calendarHeader}>
        <span className={styles.sectionLabel}>Select a day</span>

        <div className={styles.monthControls}>
          <button
            type='button'
            className={styles.monthButton}
            onClick={() => changeMonth(-1)}
            aria-label='Previous month'
          >
            <ArrowLeft size={15} />
          </button>

          <span className={styles.monthName}>{formatMonth(visibleMonth)}</span>

          <button
            type='button'
            className={styles.monthButton}
            onClick={() => changeMonth(1)}
            aria-label='Next month'
          >
            <ArrowRight size={15} />
          </button>
        </div>
      </div>

      <div className={styles.calendarGrid}>
        {WEEKDAYS.map((day) => (
          <span
            key={day}
            className={styles.weekday}
          >
            {day}
          </span>
        ))}

        <AnimatePresence
          mode='wait'
          initial={false}
        >
          <motion.div
            key={`${visibleMonth.getFullYear()}-${visibleMonth.getMonth()}`}
            className={styles.daysGrid}
            initial={reduceMotion ? false : { opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -5 }}
            transition={{ duration: 0.18 }}
          >
            {calendarDays.map((day, index) => {
              if (!day) {
                return <span key={`empty-${index}`} />;
              }

              const date = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), day);
              const unavailable = date.getDay() === 0;
              const selected = isSelected(day);

              return (
                <button
                  key={day}
                  type='button'
                  disabled={unavailable}
                  onClick={() => onSelect(date)}
                  className={`${styles.dayButton} ${selected ? styles.selectedDay : ""} ${unavailable ? styles.unavailableDay : ""}`}
                  aria-pressed={selected}
                  aria-label={formatFullDate(date)}
                >
                  {day}
                </button>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function TimeSlots({ selectedSlot, onSelect }) {
  return (
    <div className={styles.timeSection}>
      <div className={styles.timeHeader}>
        <span className={styles.sectionLabel}>Available times</span>
        <span className={styles.timezone}>Local time</span>
      </div>

      <div className={styles.slotsGrid}>
        {SLOTS.map((slot, index) => {
          const selected = selectedSlot === slot.label;

          return (
            <motion.button
              key={slot.label}
              type='button'
              disabled={slot.taken}
              onClick={() => onSelect(slot.label)}
              className={`${styles.slotButton} ${selected ? styles.selectedSlot : ""} ${slot.taken ? styles.takenSlot : ""}`}
              aria-pressed={selected}
              initial={false}
              animate={selected && !slot.taken ? { scale: 1.025 } : { scale: 1 }}
              transition={{ duration: 0.16 }}
              style={undefined}
            >
              {slot.label}
              {slot.taken && <span className={styles.takenLabel}>Booked</span>}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

function BookingConfirmation({ date, slot, onReset, reduceMotion }) {
  return (
    <motion.div
      className={styles.confirmation}
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <motion.div
        className={styles.successIcon}
        initial={reduceMotion ? false : { scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.3 }}
      >
        <Check
          size={24}
          strokeWidth={2.2}
        />
      </motion.div>

      <h3 className={styles.confirmationTitle}>You're booked!</h3>
      <p className={styles.confirmationText}>Your appointment has been successfully scheduled.</p>

      <div className={styles.confirmationDetails}>
        <div className={styles.detailRow}>
          <CalendarDays size={16} />
          <span>{formatFullDate(date)}</span>
        </div>
        <div className={styles.detailRow}>
          <Clock3 size={16} />
          <span>{slot}</span>
        </div>
        <div className={styles.detailRow}>
          <MapPin size={16} />
          <span>Riverside Heart &amp; Medical Group</span>
        </div>
      </div>

      <div className={styles.doctorDetails}>
        <span className={styles.doctorAvatar}>DN</span>
        <div>
          <span className={styles.doctorName}>Dr. Nair</span>
          <span className={styles.doctorRole}>Your healthcare provider</span>
        </div>
      </div>

      <button
        type='button'
        className={styles.resetButton}
        onClick={onReset}
      >
        <RefreshCw size={14} />
        Book another appointment
      </button>
    </motion.div>
  );
}

export default function Widget04Booking() {
  const reduceMotion = useReducedMotion();

  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);

  const canBook = selectedDate && selectedSlot && !isSubmitting;

  const handleDateSelect = (date) => {
    setSelectedDate(date);
    setIsConfirmed(false);
  };

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot);
    setIsConfirmed(false);
  };

  const handleBook = async () => {
    if (!canBook) return;

    setIsSubmitting(true);

    await new Promise((resolve) => setTimeout(resolve, 800));

    setIsSubmitting(false);
    setIsConfirmed(true);
  };

  const handleReset = () => {
    setSelectedDate(null);
    setSelectedSlot(null);
    setIsSubmitting(false);
    setIsConfirmed(false);
  };

  return (
    <div className={styles.demo}>
      <div className={styles.card}>
        <AnimatePresence
          mode='wait'
          initial={false}
        >
          {isConfirmed ? (
            <BookingConfirmation
              key='confirmation'
              date={selectedDate}
              slot={selectedSlot}
              onReset={handleReset}
              reduceMotion={reduceMotion}
            />
          ) : (
            <motion.div
              key='booking'
              className={styles.bookingContent}
              initial={reduceMotion ? false : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -5 }}
              transition={{ duration: 0.2 }}
            >
              <div className={styles.heading}>
                <h2>Book an Appointment</h2>
                <p>Choose a date and time that works for you.</p>
              </div>

              <Calendar
                selectedDate={selectedDate}
                onSelect={handleDateSelect}
                reduceMotion={reduceMotion}
              />

              <TimeSlots
                selectedSlot={selectedSlot}
                onSelect={handleSlotSelect}
              />

              <div className={styles.bookingFooter}>
                {selectedDate && selectedSlot && (
                  <motion.p
                    className={styles.selectionSummary}
                    initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {formatFullDate(selectedDate)} · {selectedSlot}
                  </motion.p>
                )}

                <button
                  type='button'
                  className={styles.submitButton}
                  disabled={!canBook}
                  onClick={handleBook}
                >
                  {isSubmitting ? (
                    <>
                      <span className={styles.spinner} />
                      Booking...
                    </>
                  ) : (
                    "Confirm appointment"
                  )}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
