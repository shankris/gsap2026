/* src/demos/widget-05-booking2/Demo.jsx */
"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CalendarDays, Clock3, ChevronLeft, ChevronRight, MapPin, UserRound, Download, RefreshCw } from "lucide-react";
import styles from "./Demo.module.css";

const DAY_COUNT = 60;
const PAGE_SIZE = 7;

const SLOTS = [{ label: "9:00 AM" }, { label: "10:00 AM" }, { label: "11:00 AM" }, { label: "1:00 PM" }, { label: "2:00 PM" }, { label: "3:00 PM" }];

const formatDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatDate = (date, options) => new Intl.DateTimeFormat("en-US", options).format(date);

const addDays = (date, amount) => {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
};

const generateAvailability = (startDate) => {
  const availability = {};

  for (let i = 0; i < DAY_COUNT; i++) {
    const date = addDays(startDate, i);
    const dateKey = formatDateKey(date);

    // Sundays are unavailable.
    if (date.getDay() === 0) {
      availability[dateKey] = null;
      continue;
    }

    const slots = SLOTS.map((slot) => ({
      ...slot,
      taken: Math.random() < 0.35,
    }));

    // Always leave at least one slot available.
    if (slots.every((slot) => slot.taken)) {
      const randomIndex = Math.floor(Math.random() * slots.length);
      slots[randomIndex].taken = false;
    }

    availability[dateKey] = slots;
  }

  return availability;
};

const getInitialDate = () => {
  const date = new Date();
  date.setHours(12, 0, 0, 0);

  // Start on the next available day if today is Sunday.
  if (date.getDay() === 0) {
    date.setDate(date.getDate() + 1);
  }

  return date;
};

const getMonthLabel = (dates) => {
  if (!dates.length) return "";

  const first = dates[0];
  const last = dates[dates.length - 1];

  if (first.getMonth() === last.getMonth() && first.getFullYear() === last.getFullYear()) {
    return formatDate(first, {
      month: "long",
      year: "numeric",
    });
  }

  return `${formatDate(first, { month: "short" })} – ${formatDate(last, { month: "short", year: "numeric" })}`;
};

const isSameDay = (first, second) => first && second && formatDateKey(first) === formatDateKey(second);

function DateSelector({ dates, selectedDate, onSelect, page, onPageChange, reduceMotion }) {
  const visibleDates = dates.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const canGoBack = page > 0;
  const canGoForward = (page + 1) * PAGE_SIZE < dates.length;

  return (
    <section className={styles.dateSection}>
      <div className={styles.sectionHeader}>
        <div className={styles.sectionTitleGroup}>
          <CalendarDays size={15} />
          <span className={styles.sectionTitle}>Select a date</span>
        </div>

        <div className={styles.dateNavigation}>
          <span className={styles.monthLabel}>{getMonthLabel(visibleDates)}</span>

          <button
            type='button'
            className={styles.navButton}
            onClick={() => onPageChange(page - 1)}
            disabled={!canGoBack}
            aria-label='Previous dates'
          >
            <ChevronLeft size={14} />
          </button>

          <button
            type='button'
            className={styles.navButton}
            onClick={() => onPageChange(page + 1)}
            disabled={!canGoForward}
            aria-label='Next dates'
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      <AnimatePresence
        mode='wait'
        initial={false}
      >
        <motion.div
          key={page}
          className={styles.dateGrid}
          initial={reduceMotion ? false : { opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, x: -8 }}
          transition={{ duration: 0.2 }}
        >
          {visibleDates.map((date) => {
            const unavailable = date.getDay() === 0;
            const selected = isSameDay(date, selectedDate);

            return (
              <button
                type='button'
                key={formatDateKey(date)}
                className={`${styles.dateButton} ${selected ? styles.selectedDate : ""} ${unavailable ? styles.unavailableDate : ""}`}
                onClick={() => onSelect(date)}
                disabled={unavailable}
                aria-pressed={selected}
              >
                <span className={styles.dateWeekday}>{formatDate(date, { weekday: "short" })}</span>

                <span className={styles.dateNumber}>{date.getDate()}</span>

                <span className={styles.dateMonth}>{formatDate(date, { month: "short" })}</span>

                {unavailable && <span className={styles.unavailableMark} />}
              </button>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

function TimeSelector({ slots, selectedSlot, onSelect, disabled }) {
  return (
    <section className={styles.timeSection}>
      <div className={styles.sectionHeader}>
        <div className={styles.sectionTitleGroup}>
          <Clock3 size={15} />
          <span className={styles.sectionTitle}>Available times</span>
        </div>

        <span className={styles.timezone}>Local time</span>
      </div>

      <div className={`${styles.timeScroller} ${disabled ? styles.timeDisabled : ""}`}>
        <div className={styles.timeTrack}>
          {slots.map((slot) => {
            const selected = selectedSlot === slot.label;

            return (
              <button
                type='button'
                key={slot.label}
                className={`${styles.timeButton} ${selected ? styles.selectedTime : ""} ${slot.taken ? styles.takenTime : ""}`}
                onClick={() => onSelect(slot.label)}
                disabled={disabled || slot.taken}
                aria-pressed={selected}
              >
                {slot.label}

                {slot.taken && <span className={styles.takenText}>Booked</span>}
              </button>
            );
          })}
        </div>
      </div>

      <p className={styles.timeHint}>{disabled ? "Select a date to view available times" : slots.every((slot) => slot.taken) ? "No available appointments for this date" : "Unavailable times are marked as booked"}</p>
    </section>
  );
}

function downloadCalendarEvent(date, slot) {
  if (!date || !slot) return;

  const [time, period] = slot.split(" ");
  const [hours, minutes] = time.split(":").map(Number);

  let hour = hours % 12;
  if (period === "PM") hour += 12;

  const start = new Date(date);
  start.setHours(hour, minutes, 0, 0);

  const end = new Date(start);
  end.setMinutes(end.getMinutes() + 30);

  // Local floating date/time avoids unintended UTC conversion.
  const toCalendarDate = (value) => `${value.getFullYear()}${String(value.getMonth() + 1).padStart(2, "0")}${String(value.getDate()).padStart(2, "0")}T${String(value.getHours()).padStart(2, "0")}${String(value.getMinutes()).padStart(2, "0")}00`;

  const event = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//UI Toolbox//Appointment Booking//EN", "BEGIN:VEVENT", `DTSTART:${toCalendarDate(start)}`, `DTEND:${toCalendarDate(end)}`, "SUMMARY:Appointment with Dr. Nair", "LOCATION:Riverside Heart & Medical Group", "DESCRIPTION:Your scheduled appointment with Dr. Nair.", "END:VEVENT", "END:VCALENDAR"].join("\r\n");

  const blob = new Blob([event], {
    type: "text/calendar;charset=utf-8",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "appointment.ics";
  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

function BookingConfirmation({ date, slot, onChange, onBookAnother, reduceMotion }) {
  return (
    <motion.div
      className={styles.confirmation}
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className={styles.confirmationIcon}>
        <svg
          className={styles.checkSvg}
          viewBox='0 0 48 48'
          fill='none'
          aria-hidden='true'
        >
          <motion.path
            d='M12 24.5L20.5 33L36 16'
            stroke='currentColor'
            strokeWidth='3'
            strokeLinecap='round'
            strokeLinejoin='round'
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.55, delay: 0.15 }}
          />
        </svg>
      </div>

      <div className={styles.confirmationHeading}>
        <span className={styles.confirmationEyebrow}>Appointment confirmed</span>

        <h2>You&apos;re all set!</h2>

        <p>Your appointment has been successfully scheduled.</p>
      </div>

      <div className={styles.appointmentDetails}>
        <div className={styles.appointmentDetail}>
          <CalendarDays size={16} />
          <div>
            <span className={styles.detailLabel}>Date</span>
            <strong>
              {formatDate(date, {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </strong>
          </div>
        </div>

        <div className={styles.appointmentDetail}>
          <Clock3 size={16} />
          <div>
            <span className={styles.detailLabel}>Time</span>
            <strong>{slot}</strong>
          </div>
        </div>

        <div className={styles.appointmentDetail}>
          <MapPin size={16} />
          <div>
            <span className={styles.detailLabel}>Location</span>
            <strong>Riverside Heart &amp; Medical Group</strong>
          </div>
        </div>
      </div>

      <div className={styles.provider}>
        <div className={styles.providerAvatar}>DN</div>

        <div className={styles.providerInfo}>
          <strong>Dr. Nair</strong>
          <span>Healthcare provider</span>
        </div>

        <UserRound
          size={17}
          color='currentColor'
          style={{ marginLeft: "auto", opacity: 0.45 }}
        />
      </div>

      <div className={styles.confirmationActions}>
        <button
          type='button'
          className={styles.calendarButton}
          onClick={() => downloadCalendarEvent(date, slot)}
        >
          <Download size={14} />
          Add to calendar
        </button>

        <button
          type='button'
          className={styles.changeButton}
          onClick={onChange}
        >
          Change
        </button>
      </div>

      <button
        type='button'
        className={styles.bookAnother}
        onClick={onBookAnother}
      >
        <RefreshCw size={12} />
        Book another appointment
      </button>
    </motion.div>
  );
}

function getRelativeDate(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const target = new Date(date);
  target.setHours(0, 0, 0, 0);

  const days = Math.round((Date.UTC(target.getFullYear(), target.getMonth(), target.getDate()) - Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) / 86400000);

  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";

  return `In ${days} days time`;
}

export default function Widget05Booking2() {
  const reduceMotion = useReducedMotion();

  const [today] = useState(getInitialDate);

  // Generated once per page load. Date changes do not regenerate availability.
  const [availability] = useState(() => generateAvailability(today));

  const dates = useMemo(() => Array.from({ length: DAY_COUNT }, (_, index) => addDays(today, index)), [today]);

  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState("idle");

  const availableSlots = selectedDate ? availability[formatDateKey(selectedDate)] || [] : [];

  const canBook = selectedDate && selectedSlot && availableSlots.some((slot) => slot.label === selectedSlot && !slot.taken);

  const handleDateSelect = (date) => {
    setSelectedDate(date);
    setSelectedSlot(null);
  };

  const handleBook = async () => {
    if (!canBook || status === "loading") return;

    setStatus("loading");

    // Simulated booking request.
    await new Promise((resolve) => setTimeout(resolve, 850));

    setStatus("success");

    await new Promise((resolve) => setTimeout(resolve, 550));

    setStatus("confirmed");
  };

  const handleChange = () => {
    setStatus("idle");
  };

  const handleBookAnother = () => {
    setSelectedDate(today);
    setSelectedSlot(null);
    setPage(0);
    setStatus("idle");
  };

  return (
    <div className={styles.demo}>
      <div className={styles.card}>
        <AnimatePresence
          mode='wait'
          initial={false}
        >
          {status === "confirmed" ? (
            <BookingConfirmation
              key='confirmation'
              date={selectedDate}
              slot={selectedSlot}
              onChange={handleChange}
              onBookAnother={handleBookAnother}
              reduceMotion={reduceMotion}
            />
          ) : (
            <motion.div
              key='booking'
              className={styles.bookingContent}
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              <div className={styles.heading}>
                <h2>Book an Appointment</h2>
                <p>Choose a date and time that works for you.</p>
              </div>

              <DateSelector
                dates={dates}
                selectedDate={selectedDate}
                onSelect={handleDateSelect}
                page={page}
                onPageChange={setPage}
                reduceMotion={reduceMotion}
              />

              <TimeSelector
                slots={availableSlots}
                selectedSlot={selectedSlot}
                onSelect={setSelectedSlot}
                disabled={!selectedDate}
              />

              <div className={styles.bookingFooter}>
                <div className={styles.selectedSummary}>
                  {selectedDate && selectedSlot ? (
                    <div className={styles.appointmentSummary}>
                      <span className={styles.relativeDate}>{getRelativeDate(selectedDate)}</span>
                      <strong>
                        {formatDate(selectedDate, {
                          weekday: "long",
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}{" "}
                        - {selectedSlot}
                      </strong>
                    </div>
                  ) : (
                    <span>Select your preferred appointment time</span>
                  )}
                </div>

                <button
                  type='button'
                  className={`${styles.submitButton} ${status === "success" ? styles.submitSuccess : ""}`}
                  onClick={handleBook}
                  disabled={!canBook || status === "loading"}
                >
                  {status === "loading" ? (
                    <>
                      <span className={styles.spinner} />
                      Booking appointment...
                    </>
                  ) : status === "success" ? (
                    <>
                      <Check size={15} />
                      Appointment booked
                    </>
                  ) : (
                    <>{canBook ? "Confirm appointment" : "Select a date and time"}</>
                  )}
                </button>

                <div className={styles.footerNote}>Free cancellation up to 24 hours before</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
