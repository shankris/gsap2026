/* src/demos/book-01/Demo.jsx */

"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import styles from "./Demo.module.css";

gsap.registerPlugin(useGSAP);

const groups = [
  { key: "guests", label: "Guests", options: ["1", "2", "3", "4", "5", "6"] },
  { key: "day", label: "Day", options: ["Today", "Sat 7", "Sun 8", "Tue 10"] },
  { key: "time", label: "Time", options: ["19:30", "20:00", "20:30", "21:15"] },
];

function Segment({ label, options, value, onSelect }) {
  return (
    <div className={styles.row}>
      <span className={styles.rowLabel}>{label}</span>
      <div className={styles.segment}>
        {options.map((option) => {
          const disabled = option === "21:15";

          return (
            <button
              key={option}
              type='button'
              className={`${styles.option} ${option === value ? styles.selected : ""}`}
              disabled={disabled}
              aria-pressed={option === value}
              onClick={() => onSelect(option)}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function Demo() {
  const barRef = useRef(null);
  const bookingRef = useRef(null);
  const headingRef = useRef(null);
  const buttonRef = useRef(null);
  const labelRef = useRef(null);
  const iconRef = useRef(null);
  const imageRef = useRef(null);
  const reserveTimeline = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [selection, setSelection] = useState({
    guests: "2",
    day: "Today",
    time: "19:30",
  });
  const [bookingStatus, setBookingStatus] = useState("idle");
  const [tablesLeft, setTablesLeft] = useState(6);

  useGSAP(
    () => {
      gsap.set(headingRef.current, { autoAlpha: 0, y: 6 });
      gsap.set(bookingRef.current, { height: 0, autoAlpha: 0 });
      gsap.set(".row, .send, .room", { autoAlpha: 0, y: 8 });
      gsap.set(imageRef.current, { scale: 1.06 });
      gsap.set(iconRef.current, { autoAlpha: 0 });
    },
    { scope: barRef },
  );

  const openPanel = () => {
    if (isOpen || bookingStatus === "loading") return;

    setIsOpen(true);

    const tl = gsap.timeline();

    tl.to(barRef.current, {
      width: 640,
      duration: 0.55,
      ease: "back.out(1.15)",
    })
      .to(
        buttonRef.current,
        {
          width: 40,
          paddingLeft: 0,
          paddingRight: 0,
          duration: 0.35,
          ease: "power2.out",
        },
        0.05,
      )
      .to(
        labelRef.current,
        {
          autoAlpha: 0,
          duration: 0.18,
        },
        0.05,
      )
      .to(
        iconRef.current,
        {
          autoAlpha: 1,
          duration: 0.2,
        },
        0.18,
      )
      .to(
        headingRef.current,
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.35,
          ease: "power2.out",
        },
        0.2,
      )
      .to(
        bookingRef.current,
        {
          height: "auto",
          autoAlpha: 1,
          duration: 0.65,
          ease: "back.out(1.1)",
        },
        0.16,
      )
      .to(
        ".room, .row, .send",
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.35,
          stagger: 0.055,
          ease: "power2.out",
        },
        0.38,
      )
      .to(
        imageRef.current,
        {
          scale: 1,
          duration: 0.8,
          ease: "power2.out",
        },
        0.2,
      );
  };

  const closePanel = () => {
    if (!isOpen) return;

    setIsOpen(false);

    const tl = gsap.timeline();

    tl.to(".room, .row, .send", {
      autoAlpha: 0,
      y: 6,
      duration: 0.16,
      stagger: 0.025,
      ease: "power1.in",
    })
      .to(
        bookingRef.current,
        {
          height: 0,
          autoAlpha: 0,
          duration: 0.4,
          ease: "power2.inOut",
        },
        0.08,
      )
      .to(
        headingRef.current,
        {
          autoAlpha: 0,
          y: 5,
          duration: 0.2,
        },
        0.08,
      )
      .to(
        buttonRef.current,
        {
          width: bookingStatus === "booked" ? 158 : 132,
          paddingLeft: 16,
          paddingRight: 16,
          duration: 0.35,
          ease: "power2.out",
        },
        0.2,
      )
      .to(
        iconRef.current,
        {
          autoAlpha: 0,
          duration: 0.15,
        },
        0.2,
      )
      .to(
        labelRef.current,
        {
          autoAlpha: 1,
          duration: 0.25,
        },
        0.3,
      )
      .to(
        barRef.current,
        {
          width: 560,
          duration: 0.5,
          ease: "back.out(1.1)",
        },
        0.22,
      );
  };

  const updateSelection = (key, value) => {
    setSelection((current) => ({ ...current, [key]: value }));
  };

  const reserve = () => {
    if (bookingStatus !== "idle") return;

    setBookingStatus("loading");

    reserveTimeline.current?.kill();

    reserveTimeline.current = gsap.timeline({
      onComplete: () => {
        setBookingStatus("booked");
        setTablesLeft((count) => Math.max(0, count - 1));

        gsap.delayedCall(0.55, closePanel);
        gsap.delayedCall(3.2, () => setBookingStatus("idle"));
      },
    });

    reserveTimeline.current.to({}, { duration: 0.9 });
  };

  const summary = `${selection.day}, ${selection.time}, ${selection.guests} guests`;

  return (
    <main className={styles.stage}>
      <nav
        ref={barRef}
        className={styles.bar}
        aria-label='Salvia'
      >
        <div className={styles.glass}>
          <div className={styles.topRow}>
            <a
              className={styles.brand}
              href='#'
              onClick={(e) => e.preventDefault()}
            >
              <svg
                viewBox='0 0 24 24'
                aria-hidden='true'
              >
                <path
                  d='M12 21V8.6'
                  className={styles.stem}
                />
                <path d='M12 13.6c-3.9-.3-6.3-2.6-6.6-6.4 3.9.2 6.3 2.5 6.6 6.4z' />
                <path d='M12 10.4c3.6-.4 5.8-2.6 6.1-6.1-3.6.3-5.8 2.5-6.1 6.1z' />
                <path
                  d='M12 17.6c3-.3 4.9-2 5.2-5-3 .3-4.9 2-5.2 5z'
                  className={styles.terra}
                />
              </svg>
              <span>Salvia</span>
            </a>

            <div
              ref={headingRef}
              className={styles.middle}
            >
              <div className={styles.heading}>
                <span>A table at Salvia</span>
                <small>Garden room, open till 23:00</small>
              </div>
            </div>

            <button
              ref={buttonRef}
              className={styles.bookButton}
              type='button'
              aria-expanded={isOpen}
              onClick={isOpen ? closePanel : openPanel}
            >
              <span
                ref={labelRef}
                className={styles.buttonLabel}
              >
                {bookingStatus === "booked" ? `Reserved · ${selection.time}` : "Book a table"}
              </span>
              <span
                ref={iconRef}
                className={styles.buttonIcon}
              >
                ×
              </span>
            </button>
          </div>

          <div
            ref={bookingRef}
            className={styles.booking}
          >
            <figure className={styles.room}>
              <div className={styles.roomFrame}>
                <img
                  ref={imageRef}
                  src='/demos/book-01/sala.webp'
                  alt='A table laid in the sun by a stone wall, wine glasses and lavender'
                />
              </div>
              <figcaption className={styles.roomTag}>
                <strong>The garden room</strong>
                <span>{tablesLeft} tables left tonight</span>
              </figcaption>
            </figure>

            <div className={styles.form}>
              {groups.map((group) => (
                <Segment
                  key={group.key}
                  label={group.label}
                  options={group.options}
                  value={selection[group.key]}
                  onSelect={(value) => updateSelection(group.key, value)}
                />
              ))}

              <div className={styles.send}>
                <button
                  className={styles.reserve}
                  type='button'
                  disabled={bookingStatus !== "idle"}
                  onClick={reserve}
                >
                  <strong>{bookingStatus === "loading" ? "Reserving" : bookingStatus === "booked" ? "Reserved" : "Reserve"}</strong>

                  <span>{summary}</span>

                  <span className={styles.reserveIcon}>
                    {bookingStatus === "loading" ? (
                      <i className={styles.spinner} />
                    ) : bookingStatus === "booked" ? (
                      <svg
                        viewBox='0 0 20 20'
                        aria-hidden='true'
                      >
                        <path d='m4 10 4 4 8-8' />
                      </svg>
                    ) : (
                      <svg
                        viewBox='0 0 20 20'
                        aria-hidden='true'
                      >
                        <path d='M4 10h11M11 5.6 15.4 10 11 14.4' />
                      </svg>
                    )}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </main>
  );
}
