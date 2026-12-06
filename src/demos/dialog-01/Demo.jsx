/* src/demos/dialog-01/Demo.jsx */

"use client";

import styles from "./Demo.module.css";
import { useEffect, useRef } from "react";
import gsap from "gsap";

const PROJECT = "halcyon-web";

export default function Demo() {
  const panelRef = useRef(null);
  const openButtonRef = useRef(null);
  const scrimRef = useRef(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    const panel = panelRef.current;
    const button = openButtonRef.current;
    const scrim = scrimRef.current;
    const dialog = dialogRef.current;

    const input = dialog.querySelector(`.${styles.confirmInput}`);
    const deleteButton = dialog.querySelector(`.${styles.delete}`);
    const deleteFill = dialog.querySelector(`.${styles.deleteFill}`);

    gsap.set(deleteFill, {
      scaleX: 0,
      transformOrigin: "left center",
    });

    const updateProgress = () => {
      const value = input.value;
      let matched = 0;

      while (matched < value.length && matched < PROJECT.length && value[matched] === PROJECT[matched]) {
        matched++;
      }

      const wrong = matched < value.length;
      const progress = wrong ? (matched / PROJECT.length) * 0.6 : matched / PROJECT.length;

      deleteButton.disabled = value !== PROJECT;

      gsap.to(deleteFill, {
        scaleX: progress,
        duration: 0.35,
        ease: "power2.out",
        overwrite: true,
      });
    };

    input.addEventListener("input", updateProgress);

    if (!panel || !button || !scrim || !dialog) return;

    let isAnimating = false;
    let isOpen = false;

    // Same spring-like easing as the original animation.
    const spring = (time) => {
      if (time >= 1) return 1;

      const damping = 6.5;
      return 1 - Math.exp(-damping * time) * Math.cos(2.5 * Math.PI * time);
    };

    const openDialog = () => {
      if (isOpen || isAnimating) return;

      isAnimating = true;
      isOpen = true;

      dialog.hidden = false;
      gsap.set(dialog, {
        x: 0,
        y: 0,
        scale: 1,
        opacity: 1,
      });
      const buttonRect = button.getBoundingClientRect();
      const dialogRect = dialog.getBoundingClientRect();

      const origin = {
        x: buttonRect.left + buttonRect.width / 2 - (dialogRect.left + dialogRect.width / 2),
        y: buttonRect.top + buttonRect.height / 2 - (dialogRect.top + dialogRect.height / 2),
      };

      gsap.set(dialog, {
        x: origin.x,
        y: origin.y,
        scale: 0.14,
        opacity: 0,
      });

      gsap.set(scrim, {
        opacity: 0,
        pointerEvents: "auto",
      });

      const timeline = gsap.timeline({
        onComplete: () => {
          isAnimating = false;
        },
      });

      timeline.to(
        scrim,
        {
          opacity: 1,
          duration: 0.4,
          ease: "power2.out",
        },
        0,
      );

      timeline.to(
        panel,
        {
          filter: "blur(3px)",
          scale: 0.975,
          duration: 0.55,
          ease: "power3.out",
        },
        0,
      );

      timeline.to(
        dialog,
        {
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.75,
          ease: spring,
        },
        0,
      );
    };

    const closeDialog = () => {
      if (!isOpen || isAnimating) return;

      isOpen = false;
      isAnimating = true;

      const buttonRect = button.getBoundingClientRect();
      const dialogRect = dialog.getBoundingClientRect();

      const origin = {
        x: buttonRect.left + buttonRect.width / 2 - (dialogRect.left + dialogRect.width / 2),
        y: buttonRect.top + buttonRect.height / 2 - (dialogRect.top + dialogRect.height / 2),
      };

      const timeline = gsap.timeline({
        onComplete: () => {
          dialog.hidden = true;
          isAnimating = false;
          scrim.style.pointerEvents = "none";
          openButtonRef.current?.focus({ preventScroll: true });
        },
      });

      timeline.to(
        scrim,
        {
          opacity: 0,
          duration: 0.35,
          ease: "power2.out",
        },
        0,
      );

      timeline.to(
        panel,
        {
          filter: "blur(0px)",
          scale: 1,
          duration: 0.45,
          ease: spring,
        },
        0,
      );

      timeline.to(
        dialog,
        {
          x: origin.x,
          y: origin.y,
          scale: 0.14,
          duration: 0.36,
          ease: "power3.in",
        },
        0,
      );

      timeline.to(
        dialog,
        {
          opacity: 0,
          duration: 0.16,
        },
        0.2,
      );
    };

    const closeButtons = dialog.querySelectorAll(`.${styles.close}, .${styles.ghost}`);

    button.addEventListener("click", openDialog);

    closeButtons.forEach((closeButton) => {
      closeButton.addEventListener("click", closeDialog);
    });

    scrim.addEventListener("click", closeDialog);

    return () => {
      button.removeEventListener("click", openDialog);
      closeButtons.forEach((closeButton) => closeButton.removeEventListener("click", closeDialog));
      scrim.removeEventListener("click", closeDialog);

      // Remove the progress input listener
      input.removeEventListener("input", updateProgress);

      // Stop any ongoing progress animation
      gsap.killTweensOf(deleteFill);

      gsap.killTweensOf([panel, dialog, scrim]);
    };
  }, []);

  return (
    <main className={styles.stage}>
      <div className={styles.frame}>
        {/* Project settings panel */}
        <section
          className={styles.panel}
          ref={panelRef}
          aria-labelledby='dz-title'
        >
          <header className={styles.panelHead}>
            <p className={styles.panelCrumb}>
              Kestrel
              <svg
                viewBox='0 0 12 12'
                aria-hidden='true'
              >
                <path d='M4.5 2.5l3.5 3.5-3.5 3.5' />
              </svg>
              <span>{PROJECT}</span>
              <svg
                viewBox='0 0 12 12'
                aria-hidden='true'
              >
                <path d='M4.5 2.5l3.5 3.5-3.5 3.5' />
              </svg>
              Settings
            </p>

            <h2
              className={styles.panelTitle}
              id='dz-title'
            >
              Delete Project
            </h2>
          </header>

          <div className={styles.panelRow}>
            <span
              className={styles.avatar}
              aria-hidden='true'
            >
              H
            </span>

            <span className={styles.panelInfo}>
              <span className={styles.panelName}>{PROJECT}</span>
              <span className={styles.panelMeta}>Production · 214 deploys · 3 domains</span>
            </span>

            <button
              className={styles.open}
              type='button'
              ref={openButtonRef}
            >
              <svg
                viewBox='0 0 20 20'
                aria-hidden='true'
              >
                <path d='M4 6h12M8 6V4.6c0-.6.4-1 1-1h2c.6 0 1 .4 1 1V6M6 6l.7 9.4c0 .6.5 1.1 1.1 1.1h4.4c.6 0 1.1-.5 1.1-1.1L14 6' />
              </svg>
              <span>Delete project</span>
            </button>
          </div>
        </section>

        {/* Dialog backdrop */}
        <div
          className={styles.scrim}
          ref={scrimRef}
          aria-hidden='true'
        />

        {/* Delete confirmation dialog */}
        <section
          className={styles.dialog}
          ref={dialogRef}
          role='dialog'
          aria-modal='true'
          aria-labelledby='dl-title'
          aria-describedby='dl-text'
          hidden
        >
          <div
            className={styles.dialogShell}
            aria-hidden='true'
          >
            <div className={styles.dialogGlow} />
            <div className={styles.dialogDark} />
          </div>

          <div className={styles.dialogBody}>
            <div className={styles.dialogTop}>
              <span
                className={styles.badge}
                aria-hidden='true'
              >
                <svg viewBox='0 0 24 24'>
                  <path d='M12 4.2l8.4 14.6H3.6z' />
                  <path d='M12 10v3.6' />
                  <path d='M12 16.3v.1' />
                </svg>
              </span>

              <button
                className={styles.close}
                type='button'
                aria-label='Close'
              >
                <svg
                  viewBox='0 0 16 16'
                  aria-hidden='true'
                >
                  <path d='M4.5 4.5l7 7M11.5 4.5l-7 7' />
                </svg>
              </button>
            </div>

            <h3
              className={styles.dialogTitle}
              id='dl-title'
            >
              Delete project
            </h3>

            <p
              className={styles.dialogText}
              id='dl-text'
            >
              This permanently removes <strong>{PROJECT}</strong>, its 214 deploys and 3 domains. It can’t be undone after the toast goes.
            </p>

            <label
              className={styles.confirmLabel}
              htmlFor='dl-input'
            >
              Type <code>{PROJECT}</code> to confirm
            </label>

            <div className={styles.confirm}>
              <input
                className={styles.confirmInput}
                id='dl-input'
                type='text'
                placeholder={PROJECT}
                autoComplete='off'
                autoCapitalize='off'
                spellCheck='false'
              />

              <svg
                className={styles.confirmOk}
                viewBox='0 0 20 20'
                aria-hidden='true'
              >
                <path d='M5 10.4l3.3 3.2L15 6.8' />
              </svg>
            </div>

            <p
              className={styles.confirmHint}
              aria-live='polite'
            />

            <div className={styles.dialogActions}>
              <button
                className={styles.ghost}
                type='button'
              >
                Cancel
              </button>

              <button
                className={styles.delete}
                type='button'
                disabled
              >
                <span
                  className={styles.deleteFill}
                  aria-hidden='true'
                />

                <span className={styles.deleteLabel}>
                  <svg
                    className={styles.bin}
                    viewBox='0 0 20 20'
                    aria-hidden='true'
                  >
                    <path d='M3.8 6h12.4M8 6V4.6c0-.6.4-1 1-1h2c.6 0 1 .4 1 1V6M5.9 6.6l.8 8.8c.1.6.5 1.1 1.1 1.1h4.4c.6 0 1.1-.5 1.1-1.1l.8-8.8M8.6 9.2v4.4M11.4 9.2v4.4' />
                  </svg>
                  Delete project
                </span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
