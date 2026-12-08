/* src/demos/button-12-rent/Demo.jsx */

"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import styles from "./Demo.module.css";

gsap.registerPlugin(useGSAP);

export default function Demo() {
  const container = useRef(null);

  useGSAP(
    () => {
      const $ = gsap.utils.selector(container);
      const box = $("[data-pr]")[0];
      const btn = $("[data-btn]")[0];
      const body = $("[data-body]")[0];
      const plate = $("[data-plate]")[0];
      const key = $("[data-key]")[0];
      const tick = $("[data-tick]")[0];
      const lineBox = $("[data-linebox]")[0];
      const line = $("[data-line]")[0];
      const label = $("[data-label]")[0];
      const sub = $("[data-sub]")[0];
      const amount = $("[data-amount]")[0];
      const note = $("[data-note]")[0];
      const live = $("[data-live]")[0];

      const TIME = 1.3;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let state = "idle";
      let job;

      function set(el, value) {
        gsap.killTweensOf(el);
        gsap.set(el, { yPercent: 0, opacity: 1 });
        delete el.dataset.to;
        el.textContent = value;
      }

      function roll(el, value) {
        if (el.textContent === value || el.dataset.to === value) return;
        if (reduced) return set(el, value);

        el.dataset.to = value;
        gsap.to(el, {
          yPercent: -60,
          opacity: 0,
          duration: 0.14,
          ease: "power2.in",
          overwrite: true,
          onComplete() {
            el.textContent = value;
            delete el.dataset.to;
            gsap.fromTo(
              el,
              { yPercent: 60, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.32,
                ease: "back.out(2)",
              },
            );
          },
        });
      }

      function words(quick = false) {
        const values = state === "idle" ? ["Pay rent", "December, due in 3 days", "$1,240", "Flat 4B, 12 Alder Row"] : state === "busy" ? ["Paying", "Talking to your bank", "$1,240", "Flat 4B, 12 Alder Row"] : ["Rent paid", "December is covered", "Jan 1", "Receipt sent. Next rent is due Jan 1"];

        [label, sub, amount, note].forEach((el, i) => (quick ? set(el, values[i]) : roll(el, values[i])));
      }

      function idle() {
        if (job) job.kill();
        state = "idle";
        box.classList.remove(styles.isPaid);
        btn.setAttribute("aria-label", "Pay rent, 1,240 dollars");
        words(true);

        gsap.killTweensOf([body, key, tick, line, lineBox, plate]);
        gsap.set(key, { rotation: 0, scale: 1, opacity: 1 });
        gsap.set(plate, { scale: 1 });
        gsap.set(line, { scaleX: 0 });
        gsap.set(lineBox, { opacity: 0 });
        gsap.set(tick, { strokeDashoffset: 1 });
      }

      function paid() {
        state = "paid";
        box.classList.add(styles.isPaid);
        btn.setAttribute("aria-label", "Rent paid for December. Press to start over");
        words();
        live.textContent = "Rent paid for December. Next rent is due January first.";
      }

      function pay() {
        if (state === "busy") return;
        if (state === "paid") return idle();

        state = "busy";
        words();

        if (reduced) {
          paid();
          gsap.set(key, { opacity: 0 });
          gsap.set(tick, { strokeDashoffset: 0 });
          return;
        }

        job = gsap
          .timeline()
          .to(body, { scale: 0.965, duration: 0.09, ease: "power2.out" }, 0)
          .to(body, { scale: 1, duration: 0.55, ease: "elastic.out(1.1,0.45)" }, 0.09)
          .to(key, { rotation: 90, duration: 0.5, ease: "back.out(2.2)", transformOrigin: "50% 50%" }, 0.02)
          .fromTo(
            plate,
            { scale: 1 },
            {
              keyframes: { scale: [1, 1.1, 1] },
              duration: 0.45,
              ease: "power2.out",
            },
            0.05,
          )
          .to(lineBox, { opacity: 1, duration: 0.2 }, 0.1)
          .fromTo(
            line,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: TIME,
              ease: "power1.inOut",
            },
            0.15,
          )
          .call(paid, null, 0.15 + TIME)
          .to(lineBox, { opacity: 0, duration: 0.25 }, 0.15 + TIME)
          .to(key, { scale: 0.4, opacity: 0, duration: 0.2, ease: "power2.in" }, 0.15 + TIME)
          .to(tick, { strokeDashoffset: 0, duration: 0.4, ease: "power2.out" }, 0.3 + TIME)
          .fromTo(
            plate,
            { scale: 1 },
            {
              keyframes: { scale: [1, 1.16, 1] },
              duration: 0.5,
              ease: "power2.out",
            },
            0.3 + TIME,
          );
      }

      function nudge() {
        if (reduced || state !== "idle") return;
        gsap.fromTo(
          key,
          { rotation: 0 },
          {
            keyframes: { rotation: [0, 14, -8, 4, 0] },
            duration: 0.55,
            ease: "power1.inOut",
            transformOrigin: "50% 50%",
            overwrite: true,
          },
        );
      }

      btn.addEventListener("click", pay);
      btn.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "touch") nudge();
      });

      idle();

      if (!reduced) {
        gsap.from(box, {
          opacity: 0,
          y: 16,
          scale: 0.94,
          duration: 1,
          ease: "elastic.out(1,0.7)",
          clearProps: "opacity,transform",
        });
      }

      return () => {
        btn.removeEventListener("click", pay);
        if (job) job.kill();
      };
    },
    { scope: container },
  );

  return (
    <main
      className={styles.stage}
      ref={container}
    >
      <div
        className={styles.pr}
        data-pr
      >
        <button
          className={styles.btn}
          type='button'
          data-btn
          aria-label='Pay rent, 1,240 dollars'
        >
          <span
            className={styles.body}
            data-body
          >
            <span
              className={styles.plate}
              data-plate
            >
              <svg
                className={styles.key}
                data-key
                viewBox='0 0 24 24'
                aria-hidden='true'
              >
                <circle
                  cx='12'
                  cy='7.2'
                  r='4.2'
                />
                <path d='M12 11.4v9.1M12 16.2h3.2M12 19.4h2.4' />
              </svg>
              <svg
                className={styles.ok}
                viewBox='0 0 24 24'
                aria-hidden='true'
              >
                <path
                  data-tick
                  pathLength='1'
                  d='M6.2 12.6 10.4 16.8 17.8 8.2'
                />
              </svg>
            </span>

            <span className={styles.text}>
              <span className={`${styles.clip} ${styles.label}`}>
                <span data-label>Pay rent</span>
              </span>
              <span className={`${styles.clip} ${styles.sub}`}>
                <span data-sub>December, due in 3 days</span>
              </span>
            </span>

            <span className={styles.amount}>
              <span className={`${styles.clip} ${styles.amountClip}`}>
                <span data-amount>$1,240</span>
              </span>
            </span>

            <i
              className={styles.lineBox}
              data-linebox
            >
              <i
                className={styles.line}
                data-line
              />
            </i>
          </span>
        </button>

        <p className={styles.note}>
          <span className={styles.clip}>
            <span data-note>Flat 4B, 12 Alder Row</span>
          </span>
        </p>
      </div>

      <span
        className={styles.live}
        data-live
        aria-live='polite'
      />
    </main>
  );
}
