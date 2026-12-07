/* src/demos/widget-09-delete/Demo.jsx */
"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const accountName = "mara-studio";
const initialRows = [
  { name: "Projects", count: 48 },
  { name: "Files", count: 1204 },
  { name: "Invoices", count: 36 },
];

const format = (value) => value.toLocaleString("en-US");

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [deleted, setDeleted] = useState(false);
  const [undoUntil, setUndoUntil] = useState(null);
  const [remaining, setRemaining] = useState("30d 00:00:00");

  const boxRef = useRef(null);
  const pillRef = useRef(null);
  const panelRef = useRef(null);
  const doneRef = useRef(null);
  const afterRef = useRef(null);
  const inputRef = useRef(null);
  const progressRef = useRef(null);
  const rowRefs = useRef([]);
  const countRefs = useRef([]);
  const holdTween = useRef(null);
  const valid = name.trim() === accountName;

  useEffect(() => {
    if (!open || deleted) return;

    gsap.to(boxRef.current, {
      width: "100%",
      height: 300,
      borderRadius: 18,
      duration: 0.55,
      ease: "elastic.out(1, 0.8)",
    });
    gsap.to(pillRef.current, {
      autoAlpha: 0,
      duration: 0.18,
    });
    gsap.to(panelRef.current, {
      autoAlpha: 1,
      delay: 0.12,
      duration: 0.3,
    });
  }, [open, deleted]);

  useEffect(() => {
    if (!deleted) return;

    gsap.to(panelRef.current, { autoAlpha: 0, duration: 0.18 });
    gsap.to(boxRef.current, {
      width: 200,
      height: 56,
      borderRadius: 28,
      duration: 0.55,
      ease: "elastic.out(1, 0.8)",
    });
    gsap.to(doneRef.current, {
      autoAlpha: 1,
      delay: 0.2,
      duration: 0.3,
    });
    gsap.to(afterRef.current, {
      autoAlpha: 1,
      delay: 0.35,
      duration: 0.3,
    });
  }, [deleted]);

  useEffect(() => {
    if (!deleted || !undoUntil) return;

    const update = () => {
      const seconds = Math.max(0, Math.floor((undoUntil - Date.now()) / 1000));
      const days = Math.floor(seconds / 86400);
      const hours = Math.floor((seconds % 86400) / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      const secs = seconds % 60;

      setRemaining(`${days}d ${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`);
    };

    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [deleted, undoUntil]);

  const stopHold = () => {
    holdTween.current?.kill();
    holdTween.current = null;
    gsap.to(progressRef.current, {
      scaleX: 0,
      duration: 0.18,
      ease: "power2.out",
    });
  };

  const deleteAccount = () => {
    holdTween.current = null;

    const timeline = gsap.timeline({
      onComplete: () => {
        setUndoUntil(Date.now() + 30 * 24 * 60 * 60 * 1000);
        setDeleted(true);
      },
    });

    rowRefs.current.forEach((row, i) => {
      const counter = { value: initialRows[i].count };
      const output = countRefs.current[i];

      timeline.call(() => row?.classList.add(styles.struck), [], i * 0.12);
      timeline.to(
        counter,
        {
          value: 0,
          duration: 0.45,
          ease: "power1.in",
          onUpdate: () => {
            if (output) output.textContent = format(Math.round(counter.value));
          },
        },
        i * 0.12,
      );
      timeline.to(
        row,
        {
          height: 0,
          opacity: 0,
          margin: 0,
          duration: 0.4,
          ease: "power2.in",
        },
        i * 0.12 + 0.3,
      );
    });
  };

  const startHold = () => {
    if (!valid || deleted || holdTween.current) return;

    holdTween.current = gsap.to(progressRef.current, {
      scaleX: 1,
      duration: 1.2,
      ease: "none",
      onComplete: deleteAccount,
    });
  };

  const undo = () => {
    gsap.killTweensOf([boxRef.current, pillRef.current, panelRef.current, doneRef.current, afterRef.current]);

    gsap.set(boxRef.current, { width: 200, height: 56, borderRadius: 28 });
    gsap.set(pillRef.current, { autoAlpha: 1 });
    gsap.set(panelRef.current, { autoAlpha: 0 });
    gsap.set(doneRef.current, { autoAlpha: 0 });
    gsap.set(afterRef.current, { autoAlpha: 0 });
    gsap.set(progressRef.current, { scaleX: 0 });

    rowRefs.current.forEach((row, i) => {
      row?.classList.remove(styles.struck);
      gsap.set(row, { clearProps: "all" });
      if (countRefs.current[i]) {
        countRefs.current[i].textContent = format(initialRows[i].count);
      }
    });

    setName("");
    setOpen(false);
    setUndoUntil(null);
    setDeleted(false);
  };

  return (
    <main className={styles.stage}>
      <div className={styles.wrap}>
        <div className={styles.account}>
          <span className={styles.avatar}>MS</span>
          <span className={styles.accountTxt}>
            <b>{accountName}</b>
            <span>Pro plan, 3 seats</span>
          </span>
        </div>

        <div className={styles.slot}>
          <div
            className={styles.box}
            ref={boxRef}
          >
            <button
              className={styles.pill}
              ref={pillRef}
              onClick={() => setOpen(true)}
              aria-hidden={open || deleted}
              tabIndex={open || deleted ? -1 : 0}
            >
              Delete account
            </button>

            <div
              className={styles.panel}
              ref={panelRef}
              aria-hidden={!open || deleted}
            >
              <p className={styles.title}>
                Delete <b>{accountName}</b>?
              </p>
              <p className={styles.description}>Everything goes, for everyone on the team.</p>

              <ul className={styles.rows}>
                {initialRows.map((item, i) => (
                  <li
                    key={item.name}
                    ref={(el) => (rowRefs.current[i] = el)}
                  >
                    <span className={styles.rowName}>{item.name}</span>
                    <strong ref={(el) => (countRefs.current[i] = el)}>{format(item.count)}</strong>
                  </li>
                ))}
              </ul>

              <label className={styles.field}>
                <span>
                  Type <b>{accountName}</b> to confirm
                </span>
                <span className={styles.fieldBox}>
                  <input
                    ref={inputRef}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete='off'
                    spellCheck='false'
                  />
                  <span
                    className={styles.check}
                    data-valid={valid}
                  >
                    ✓
                  </span>
                </span>
              </label>

              <div className={styles.actions}>
                <button
                  className={styles.cancel}
                  onClick={() => {
                    setName("");
                    setOpen(false);
                  }}
                >
                  Cancel
                </button>
                <button
                  className={`${styles.hold} ${valid ? styles.ready : ""}`}
                  disabled={!valid}
                  onPointerDown={startHold}
                  onPointerUp={stopHold}
                  onPointerLeave={stopHold}
                  onPointerCancel={stopHold}
                  onContextMenu={(e) => e.preventDefault()}
                >
                  <span
                    className={styles.progress}
                    ref={progressRef}
                  />
                  <span className={styles.holdText}>Hold to delete</span>
                </button>
              </div>
            </div>

            <div
              className={styles.done}
              ref={doneRef}
            >
              × <span>Account deleted</span>
            </div>
          </div>

          <div
            className={styles.after}
            ref={afterRef}
          >
            <p>
              Undo within 30 days <b>{remaining}</b>
            </p>
            <button onClick={undo}>Undo</button>
          </div>
        </div>
      </div>
    </main>
  );
}
