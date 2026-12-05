/* src/demos/cards-11-steps/Demo.jsx */

"use client";

import { useRef, useState } from "react";
import styles from "./Demo.module.css";

function GarageIcon() {
  return (
    <svg
      viewBox='0 0 24 24'
      aria-hidden='true'
    >
      <path d='M14.6 4.2a4.6 4.6 0 0 0-5.9 5.9l-4.6 4.6a1.9 1.9 0 0 0 2.7 2.7l4.6-4.6a4.6 4.6 0 0 0 5.9-5.9l-2.6 2.6-2.3-.4-.4-2.3z' />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg
      viewBox='0 0 16 16'
      aria-hidden='true'
    >
      <circle
        cx='8'
        cy='8'
        r='5.6'
      />
      <path d='M8 5v3.2l2 1.3' />
    </svg>
  );
}

function ServiceIcon({ type }) {
  if (type === "full") {
    return (
      <svg
        viewBox='0 0 20 20'
        aria-hidden='true'
      >
        <circle
          cx='10'
          cy='10'
          r='6.2'
        />
        <circle
          cx='10'
          cy='10'
          r='2.2'
        />
        <path d='M10 3.8v2M10 14.2v2M3.8 10h2M14.2 10h2' />
      </svg>
    );
  }

  if (type === "tyres") {
    return (
      <svg
        viewBox='0 0 20 20'
        aria-hidden='true'
      >
        <circle
          cx='10'
          cy='10'
          r='6.8'
        />
        <circle
          cx='10'
          cy='10'
          r='3.4'
        />
        <path d='M10 3.2v3.4M10 13.4v3.4M3.2 10h3.4M13.4 10h3.4' />
      </svg>
    );
  }

  if (type === "brakes") {
    return (
      <svg
        viewBox='0 0 20 20'
        aria-hidden='true'
      >
        <circle
          cx='10'
          cy='10'
          r='6.6'
        />
        <path d='M5.6 6.2a6 6 0 0 0 0 7.6M14.4 6.2a6 6 0 0 1 0 7.6' />
        <circle
          cx='10'
          cy='10'
          r='1.6'
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox='0 0 20 20'
      aria-hidden='true'
    >
      <path d='M10 3.5v13M4.4 6.75l11.2 6.5M4.4 13.25l11.2-6.5' />
      <path d='M8.3 4.6 10 6l1.7-1.4M8.3 15.4 10 14l1.7 1.4' />
    </svg>
  );
}

function CarIcon() {
  return (
    <svg
      className={styles.carIcon}
      viewBox='0 0 32 16'
      aria-hidden='true'
    >
      <path d='M2.5 11.5V9.2c0-.8.5-1.4 1.3-1.6l3.4-.8 3.2-3.2c.5-.5 1.1-.7 1.8-.7h8.4c.8 0 1.5.4 1.9 1l2.4 3.1 2.6.6c.8.2 1.4.9 1.4 1.7v2.2' />
      <path d='M6 11.5h20.5M10 6.8h14.5' />
      <circle
        cx='9'
        cy='11.8'
        r='2.1'
      />
      <circle
        cx='23.5'
        cy='11.8'
        r='2.1'
      />
    </svg>
  );
}

const services = [
  { id: "full", name: "Full service", price: "from €189" },
  { id: "tyres", name: "Tyres", price: "from €64" },
  { id: "brakes", name: "Brakes", price: "from €95" },
  { id: "air", name: "Air con", price: "from €79" },
];

const days = [
  ["Tue", "10", 0.8],
  ["Wed", "11", 0.55],
  ["Thu", "12", 0.9],
  ["Fri", "13", 0.4],
  ["Sat", "14", 0.7],
  ["Sun", "15", 0],
  ["Mon", "16", 0.35],
  ["Tue", "17", 0.6],
  ["Wed", "18", 0.85],
  ["Thu", "19", 0.3],
  ["Fri", "20", 0.5],
  ["Sat", "21", 0],
  ["Sun", "22", 0.45],
  ["Mon", "23", 0.25],
];

const times = ["08:30", "09:15", "10:00", "11:30", "14:00", "15:30"];

function isTimeUnavailable(dayIndex, timeIndex) {
  const load = days[dayIndex][2];

  return (dayIndex * 5 + timeIndex * 3) % 7 === 0 || (load > 0.75 && timeIndex % 2 === 0 && timeIndex !== 2);
}

export default function Cards11Steps() {
  const [step, setStep] = useState(0);
  const [selectedService, setSelectedService] = useState("brakes");
  const [selectedDay, setSelectedDay] = useState("12");
  const [selectedTime, setSelectedTime] = useState("10:00");

  const daysRef = useRef(null);
  const dragState = useRef({
    isDragging: false,
    startX: 0,
    scrollLeft: 0,
  });

  const [serviceChosen, setServiceChosen] = useState(false);
  const [scheduleChosen, setScheduleChosen] = useState(false);

  const selectedDayIndex = days.findIndex((item) => item[1] === selectedDay);

  function panelClass(index) {
    return `${styles.panel} ${index === step ? styles.panelActive : index < step ? styles.panelPrevious : styles.panelNext}`;
  }

  function goBack() {
    setStep((current) => Math.max(0, current - 1));
  }

  function handleDaysMouseDown(event) {
    if (event.button !== 0) return;

    const container = daysRef.current;
    if (!container) return;

    dragState.current = {
      isDragging: true,
      startX: event.pageX,
      scrollLeft: container.scrollLeft,
    };

    container.classList.add(styles.daysDragging);
  }

  function handleDaysMouseMove(event) {
    if (!dragState.current.isDragging) return;

    const container = daysRef.current;
    if (!container) return;

    event.preventDefault();

    const distance = event.pageX - dragState.current.startX;

    container.scrollLeft = dragState.current.scrollLeft - distance;
  }

  function stopDaysDragging() {
    dragState.current.isDragging = false;

    daysRef.current?.classList.remove(styles.daysDragging);
  }

  function continueBooking(event) {
    event.preventDefault();
    setStep((current) => Math.min(2, current + 1));
  }

  function chooseDay(date) {
    const index = days.findIndex((item) => item[1] === date);

    setSelectedDay(date);
    setScheduleChosen(true);

    // Keep the current time if available; otherwise select the first available.
    if (isTimeUnavailable(index, times.indexOf(selectedTime))) {
      const firstAvailable = times.findIndex((_, timeIndex) => !isTimeUnavailable(index, timeIndex));

      if (firstAvailable !== -1) {
        setSelectedTime(times[firstAvailable]);
      }
    }
  }

  function resetBooking() {
    setStep(0);
    setSelectedService("brakes");
    setSelectedDay("12");
    setSelectedTime("10:00");
    setServiceChosen(false);
    setScheduleChosen(false);
  }

  const service = services.find((item) => item.id === selectedService);
  const day = days.find((item) => item[1] === selectedDay);

  const serviceLabel = selectedService === "brakes" ? "Brake check" : service.name;

  const estimate = service.price.replace("from ", "");

  function goBack() {
    setStep((current) => Math.max(0, current - 1));
  }

  function continueBooking(event) {
    event.preventDefault();
    setStep((current) => Math.min(2, current + 1));
  }

  const ctaLabel = step === 0 ? (serviceChosen ? "Continue" : "Choose a service") : step === 1 ? (scheduleChosen ? "Continue" : "Choose a time") : "Booking confirmed";

  return (
    <main className={styles.stage}>
      <form
        className={styles.card}
        aria-labelledby='booking-title'
        onSubmit={continueBooking}
      >
        <header className={styles.header}>
          <span
            className={styles.logo}
            aria-hidden='true'
          >
            <GarageIcon />
          </span>

          <div className={styles.meta}>
            <span className={styles.brand}>Corvel Garage</span>
            <h1
              className={styles.title}
              id='booking-title'
            >
              Book a service
            </h1>
          </div>

          <span className={styles.open}>
            <ClockIcon />
            <span>Open till 18:00</span>
          </span>
        </header>

        <div className={styles.steps}>
          {["Service", "Day & time", "Confirm"].map((label, index) => (
            <div
              className={`${styles.step} ${index <= step ? styles.activeStep : ""}`}
              key={label}
            >
              <span className={styles.stepBar}>
                <span className={styles.stepFill} />
              </span>
              <span className={styles.stepLabel}>{label}</span>
            </div>
          ))}
        </div>

        <section className={styles.body}>
          {/* STEP 1 — SERVICE */}
          <div className={panelClass(0)}>
            <div className={styles.question}>What does the car need?</div>
            <div className={styles.services}>
              {services.map((item) => (
                <button
                  className={`${styles.service} ${selectedService === item.id ? styles.serviceSelected : ""}`}
                  type='button'
                  key={item.id}
                  onClick={() => {
                    setSelectedService(item.id);
                    setServiceChosen(true);
                  }}
                  aria-pressed={selectedService === item.id}
                >
                  <ServiceIcon type={item.id} />
                  <span className={styles.serviceText}>
                    <span className={styles.serviceName}>{item.name}</span>
                    <span className={styles.servicePrice}>{item.price}</span>
                  </span>
                </button>
              ))}
            </div>
            <div className={styles.car}>
              <CarIcon />
              <div className={styles.carText}>
                <span className={styles.carName}>Silver estate · 2019</span>
                <span className={styles.carSub}>48,200 mi · last service in May</span>
              </div>
              <span className={styles.carEdit}>Change</span>
            </div>
          </div>

          {/* STEP 2 — DAY AND TIME */}
          <div className={`${styles.panel} ${step === 1 ? styles.panelActive : ""}`}>
            <div className={styles.panelHeading}>
              <span>Pick a day</span>
              <span className={styles.month}>November</span>
            </div>

            <div
              ref={daysRef}
              className={styles.days}
              onMouseDown={handleDaysMouseDown}
              onMouseMove={handleDaysMouseMove}
              onMouseUp={stopDaysDragging}
              onMouseLeave={stopDaysDragging}
              onWheel={(event) => {
                if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
                  event.currentTarget.scrollLeft += event.deltaY;
                }
              }}
            >
              <div className={styles.daysTrack}>
                {days.map(([weekday, date, load]) => {
                  const isSunday = weekday === "Sun";

                  return (
                    <button
                      className={`${styles.day} ${selectedDay === date ? styles.daySelected : ""} ${isSunday ? styles.dayOff : ""}`}
                      type='button'
                      key={date}
                      disabled={isSunday}
                      onClick={() => chooseDay(date)}
                      aria-pressed={selectedDay === date}
                    >
                      <span className={styles.dayWeek}>{weekday}</span>
                      <span className={styles.dayNumber}>{date}</span>
                      <span className={styles.dayLoad}>
                        <span style={{ transform: `scaleX(${load})` }} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={styles.panelHeadingSmall}>
              <span>Drop-off time</span>
              <span className={styles.slotsNote}>4 left</span>
            </div>

            <div
              className={styles.slots}
              key={selectedDay}
            >
              {times.map((time, index) => {
                const unavailable = isTimeUnavailable(selectedDayIndex, index);

                return (
                  <button
                    className={`${styles.slot} ${unavailable ? styles.slotFull : ""} ${selectedTime === time ? styles.slotSelected : ""}`}
                    type='button'
                    key={time}
                    disabled={unavailable}
                    onClick={() => {
                      setSelectedTime(time);
                      setScheduleChosen(true);
                    }}
                    aria-pressed={selectedTime === time}
                  >
                    {time}
                  </button>
                );
              })}
            </div>
            <div className={styles.panelActions}>
              <button
                className={styles.panelBack}
                type='button'
                onClick={goBack}
              >
                Back
              </button>

              <button
                className={styles.panelBack}
                type='button'
                onClick={resetBooking}
              >
                Book another service
              </button>
            </div>
          </div>

          {/* STEP 3 — CONFIRMATION */}
          <div className={`${styles.panel} ${step === 2 ? styles.panelActive : ""}`}>
            <div className={`${styles.ticket} ${step === 2 ? styles.ticketConfirmed : ""}`}>
              <div className={styles.ticketTop}>
                <div>
                  <p className={styles.ticketKicker}>Booking confirmed</p>
                  <h2 className={styles.ticketTitle}>You're booked in</h2>
                  <p className={styles.ticketRef}>
                    Ref <strong>CV-48K2</strong>
                  </p>
                </div>
              </div>
              <dl className={styles.ticketRows}>
                <div className={styles.ticketRow}>
                  <dt>Service</dt>
                  <dd>{serviceLabel}</dd>
                </div>
                <div className={styles.ticketRow}>
                  <dt>When</dt>
                  <dd>
                    {day[0]} {selectedDay} Nov · {selectedTime}
                  </dd>
                </div>
                <div className={styles.ticketRow}>
                  <dt>Car</dt>
                  <dd>Silver estate · 2019</dd>
                </div>
              </dl>
              <div className={styles.ticketCut} />
              <div className={styles.ticketTotal}>
                <span>Estimate</span>
                <strong>{estimate}</strong>
              </div>
              <svg
                className={styles.stamp}
                viewBox='0 0 120 120'
                aria-hidden='true'
              >
                <defs>
                  <path
                    id='corvel-stamp-ring'
                    d='M60 60m-40 0a40 40 0 1 1 80 0a40 40 0 1 1-80 0'
                  />
                </defs>
                <circle
                  cx='60'
                  cy='60'
                  r='54'
                  className={styles.stampLine}
                />
                <circle
                  cx='60'
                  cy='60'
                  r='48.5'
                  className={styles.stampThin}
                />
                <circle
                  cx='60'
                  cy='60'
                  r='31'
                  className={styles.stampThin}
                />
                <text className={styles.stampRing}>
                  <textPath
                    href='#corvel-stamp-ring'
                    startOffset='0'
                    textLength='252'
                    lengthAdjust='spacing'
                  >
                    CORVEL GARAGE · SERVICE BOOKED ·
                  </textPath>
                </text>
                <path
                  className={styles.stampTick}
                  d='M47 60.5 56 69.5 74 50.5'
                />
              </svg>
            </div>

            <div className={styles.panelActions}>
              <button
                className={styles.panelBack}
                type='button'
                onClick={goBack}
              >
                Back
              </button>
            </div>
          </div>
        </section>

        <button
          className={`${styles.cta} ${step === 2 ? styles.ctaDone : ""}`}
          type='submit'
          disabled={step === 2}
        >
          <span className={styles.ctaBackground} />
          <span
            className={styles.ctaLabel}
            key={ctaLabel}
            aria-live='polite'
          >
            {ctaLabel}
          </span>
          {step !== 2 && (
            <svg
              viewBox='0 0 20 20'
              aria-hidden='true'
            >
              <path d='M5 10h9.5M10.5 5.5 15 10l-4.5 4.5' />
            </svg>
          )}
        </button>
      </form>
    </main>
  );
}
