"use client";

/* src/demos/cards-10/Demo.jsx */

import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const initialValues = {
  name: "Mira Holt",
  email: "mira@ketterly.app",
  zone: "GMT+1 · Berlin",
  digest: true,
};

const timeZones = ["GMT+0 · London", "GMT+1 · Berlin", "GMT−5 · New York"];

function ArrowLeft() {
  return (
    <svg
      viewBox='0 0 24 24'
      aria-hidden='true'
    >
      <path d='M14.5 6 8.5 12l6 6' />
    </svg>
  );
}

function BrandMark() {
  return (
    <svg
      viewBox='0 0 24 24'
      aria-hidden='true'
    >
      <path d='M5 5h6v6H5zM13 13h6v6h-6zM13 5l6 6M5 19l6-6' />
    </svg>
  );
}

function ChevronDown() {
  return (
    <svg
      viewBox='0 0 24 24'
      aria-hidden='true'
    >
      <path d='m7 10 5 5 5-5' />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox='0 0 24 24'
      aria-hidden='true'
    >
      <path d='M6 12.5l4 4 8-9' />
    </svg>
  );
}

function Spinner() {
  return (
    <svg
      viewBox='0 0 24 24'
      aria-hidden='true'
    >
      <circle
        cx='12'
        cy='12'
        r='8'
      />
    </svg>
  );
}

export default function Cards10() {
  const screenRef = useRef(null);
  const barRef = useRef(null);
  const saveTimer = useRef(null);
  const hideTimer = useRef(null);

  const [values, setValues] = useState({ ...initialValues });
  const [savedValues, setSavedValues] = useState({ ...initialValues });
  const [zoneOpen, setZoneOpen] = useState(false);
  const [barVisible, setBarVisible] = useState(false);
  const [barMode, setBarMode] = useState("editing");

  const changedCount = Object.keys(initialValues).filter((key) => values[key] !== savedValues[key]).length;

  const isDirty = changedCount > 0;

  useLayoutEffect(() => {
    const bar = barRef.current;

    if (!bar) return;

    gsap.killTweensOf(bar);

    if (barVisible) {
      gsap.fromTo(
        bar,
        {
          yPercent: 150,
          autoAlpha: 0,
          scaleX: 0.94,
        },
        {
          yPercent: 0,
          autoAlpha: 1,
          scaleX: 1,
          duration: 0.65,
          ease: "back.out(1.6)",
        },
      );
    } else {
      gsap.to(bar, {
        yPercent: 150,
        autoAlpha: 0,
        duration: 0.45,
        ease: "back.in(1.5)",
      });
    }

    return () => gsap.killTweensOf(bar);
  }, [barVisible]);

  useLayoutEffect(() => {
    const bar = barRef.current;

    if (!bar) return;

    gsap.to(bar, {
      backgroundColor: barMode === "saved" ? "#1f9d55" : "#17171a",
      duration: 0.35,
      ease: "power2.out",
    });
  }, [barMode]);

  function updateValue(key, value) {
    const nextValues = {
      ...values,
      [key]: value,
    };

    setValues(nextValues);

    const nextCount = Object.keys(initialValues).filter((item) => nextValues[item] !== savedValues[item]).length;

    if (nextCount > 0) {
      if (hideTimer.current) hideTimer.current.kill();

      setBarMode("editing");
      setBarVisible(true);
    } else {
      setBarVisible(false);
      setBarMode("editing");
    }
  }

  function saveChanges() {
    if (!isDirty || barMode === "saving") return;

    if (saveTimer.current) saveTimer.current.kill();
    if (hideTimer.current) hideTimer.current.kill();

    setBarMode("saving");

    saveTimer.current = gsap.delayedCall(0.9, () => {
      setSavedValues({ ...values });
      setBarMode("saved");

      hideTimer.current = gsap.delayedCall(1.3, () => {
        setBarVisible(false);
        setBarMode("editing");
      });
    });
  }

  function discardChanges() {
    if (!isDirty || barMode === "saving") return;

    if (saveTimer.current) saveTimer.current.kill();
    if (hideTimer.current) hideTimer.current.kill();

    setValues({ ...savedValues });
    setZoneOpen(false);
    setBarMode("discarded");

    hideTimer.current = gsap.delayedCall(0.7, () => {
      setBarVisible(false);
      setBarMode("editing");
    });
  }

  function selectZone(zone) {
    updateValue("zone", zone);
    setZoneOpen(false);
  }

  useLayoutEffect(() => {
    return () => {
      if (saveTimer.current) saveTimer.current.kill();
      if (hideTimer.current) hideTimer.current.kill();
    };
  }, []);

  const title = barMode === "saving" ? "Saving changes" : barMode === "saved" ? "Saved" : barMode === "discarded" ? "Discarded" : "Unsaved changes";

  const subtitle = barMode === "saved" ? "Profile updated" : barMode === "discarded" ? "Back to the saved values" : `${changedCount} ${changedCount === 1 ? "change" : "changes"}`;

  return (
    <div className={styles.stage}>
      <section
        ref={screenRef}
        className={styles.screen}
        aria-label='Profile settings'
      >
        <header className={styles.top}>
          <a
            className={styles.back}
            href='#'
            onClick={(event) => event.preventDefault()}
          >
            <ArrowLeft />
            <span>Workspace</span>
          </a>

          <span className={styles.brand}>
            <BrandMark />
            <span>Ketterly</span>
          </span>
        </header>

        <div className={styles.head}>
          <h1 className={styles.heading}>Profile</h1>
          <p className={styles.lead}>How your name and time show up to the team.</p>
        </div>

        <form
          className={styles.form}
          autoComplete='off'
          onSubmit={(event) => event.preventDefault()}
        >
          <label className={`${styles.field} ${values.name !== savedValues.name ? styles.edited : ""}`}>
            <span className={styles.fieldLabel}>Display name</span>
            <span className={styles.fieldBox}>
              <input
                className={styles.input}
                type='text'
                value={values.name}
                onChange={(event) => updateValue("name", event.target.value)}
                spellCheck='false'
              />
            </span>
          </label>

          <label className={`${styles.field} ${values.email !== savedValues.email ? styles.edited : ""}`}>
            <span className={styles.fieldLabel}>Email</span>
            <span className={styles.fieldBox}>
              <input
                className={styles.input}
                type='email'
                value={values.email}
                onChange={(event) => updateValue("email", event.target.value)}
                spellCheck='false'
              />
            </span>
          </label>

          <div className={`${styles.field} ${styles.zoneField} ${values.zone !== savedValues.zone ? styles.edited : ""}`}>
            <span className={styles.fieldLabel}>Time zone</span>

            <button
              className={styles.select}
              type='button'
              aria-haspopup='listbox'
              aria-expanded={zoneOpen}
              onClick={() => setZoneOpen((open) => !open)}
            >
              <span>{values.zone}</span>
              <ChevronDown />
            </button>

            {zoneOpen && (
              <ul
                className={styles.menu}
                role='listbox'
              >
                {timeZones.map((zone) => (
                  <li key={zone}>
                    <button
                      type='button'
                      role='option'
                      aria-selected={values.zone === zone}
                      className={values.zone === zone ? styles.optionActive : ""}
                      onClick={() => selectZone(zone)}
                    >
                      {zone}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className={`${styles.field} ${styles.digestField} ${values.digest !== savedValues.digest ? styles.edited : ""}`}>
            <span className={styles.digestText}>
              <span className={styles.fieldLabel}>Weekly digest</span>
              <span className={styles.hint}>A short email every Monday</span>
            </span>

            <button
              className={`${styles.toggle} ${values.digest ? styles.toggleOn : ""}`}
              type='button'
              role='switch'
              aria-checked={values.digest}
              onClick={() => updateValue("digest", !values.digest)}
            >
              <span className={styles.toggleKnob} />
            </button>
          </div>
        </form>

        <div
          ref={barRef}
          className={`${styles.bar} ${barMode === "saved" ? styles.barSaved : ""}`}
          role='status'
          aria-live='polite'
          aria-hidden={!barVisible}
        >
          <span className={styles.barText}>
            <span className={styles.barTitle}>{title}</span>
            <span className={styles.barSub}>{subtitle}</span>
          </span>

          {barMode === "saved" ? (
            <span className={styles.done}>
              <CheckIcon />
            </span>
          ) : barMode === "saving" ? (
            <span className={styles.actions}>
              <span className={styles.savingLabel}>
                <Spinner />
                Saving
              </span>
            </span>
          ) : barMode === "discarded" ? null : (
            <span className={styles.actions}>
              <button
                className={styles.discard}
                type='button'
                onClick={discardChanges}
              >
                Discard
              </button>

              <button
                className={styles.save}
                type='button'
                onClick={saveChanges}
              >
                Save changes
              </button>
            </span>
          )}
        </div>
      </section>

      <p className={styles.note}>Edit any form field values to see the "Unsaved Changes" bar</p>
    </div>
  );
}
