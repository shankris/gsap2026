/* src/demos/mis-10-clinic/Demo.jsx */

"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const PATIENTS = [
  ["Amal Khoury", "Follow-up", "09:12"],
  ["Omar Saleh", "Blood test results", "09:18"],
  ["Sara Mansour", "Vaccination", "09:24"],
  ["Yusuf Nasser", "Back pain", "09:31"],
  ["Lina Farah", "Annual check-up", "09:37"],
  ["Karim Aziz", "Prescription renewal", "09:44"],
  ["Maya Odeh", "Allergy review", "09:50"],
  ["Hadi Rahal", "Flu symptoms", "09:57"],
  ["Rana Issa", "Blood pressure", "10:03"],
  ["Tariq Hamdan", "Ear pain", "10:10"],
];

const initials = (name) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export default function Demo() {
  const root = useRef(null);

  useLayoutEffect(() => {
    const scope = root.current;
    const $ = (selector) => scope.querySelector(selector);
    const list = $("[data-list]");
    const nowSlot = $("[data-now-slot]");
    list.replaceChildren();
    nowSlot.replaceChildren();
    const timer = $("[data-timer]");
    const count = $("[data-qcount]");
    const call = $("[data-call]");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const today = new Date();
    const hour = today.getHours();
    $("[data-greet]").textContent = hour < 12 ? "Good morning," : hour < 18 ? "Good afternoon," : "Good evening,";
    $("[data-date]").textContent = today.toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });

    let next = 0;
    const take = () => PATIENTS[next++ % PATIENTS.length];
    let queue = [];
    let seen = 12;
    let avg = 14;
    let rowH = 46;
    let current;
    let busy = false;
    let calledAt = gsap.ticker.time - 192;

    function makeRoll(el, digits) {
      const strips = [];
      el.textContent = "";
      for (let i = 0; i < digits; i++) {
        const digit = document.createElement("span");
        const strip = document.createElement("span");
        digit.className = styles.digit;
        strip.className = styles.strip;
        for (let n = 0; n < 10; n++) {
          const number = document.createElement("span");
          number.textContent = n;
          strip.appendChild(number);
        }
        digit.appendChild(strip);
        el.appendChild(digit);
        strips.push(strip);
      }

      return (value, animate) => {
        const text = String(value).padStart(digits, "0").slice(-digits);
        el.parentElement.setAttribute("aria-label", String(value));

        strips.forEach((strip, i) => {
          const leading =
            i < digits - 1 &&
            text
              .slice(0, i + 1)
              .split("")
              .every((n) => n === "0");
          gsap.to(strip.parentElement, {
            width: leading ? 0 : "0.64em",
            duration: animate && !reduced ? 0.35 : 0,
            overwrite: true,
          });
          const y = -Number(text[i]) * 10;
          if (!animate || reduced) gsap.set(strip, { yPercent: y });
          else
            gsap.to(strip, {
              yPercent: y,
              duration: 0.7,
              ease: "back.out(1.28)",
              delay: (digits - 1 - i) * 0.04,
              overwrite: true,
            });
        });
      };
    }

    const seenRoll = makeRoll($('[data-roll="seen"]'), 3);
    const waitRoll = makeRoll($('[data-roll="waiting"]'), 2);
    const avgRoll = makeRoll($('[data-roll="avg"]'), 2);

    function patientElement(person, isCurrent = false) {
      const [name, reason, time] = person;
      const el = document.createElement(isCurrent ? "div" : "li");
      el.className = isCurrent ? styles.current : styles.patient;
      el.innerHTML = `
        <span class="${styles.avatar}">${initials(name)}</span>
        <span class="${styles.patientText}">
          <b>${name}</b>
          <span>${reason}${isCurrent ? "" : `, arrived ${time}`}</span>
        </span>
        ${isCurrent ? "" : `<span class="${styles.eta}"></span>`}
      `;
      return el;
    }

    function measure() {
      const visible = innerHeight < 560 || innerWidth < 380 ? 3 : 5;
      list.style.setProperty("--vis", visible);
      rowH = parseFloat(getComputedStyle(list).height) / visible || 46;
    }

    function updateQueue() {
      queue.forEach((item, i) => {
        item.el.classList.toggle(styles.isNext, i === 0);
        item.el.querySelector(`.${styles.eta}`).textContent = i === 0 ? "Next" : `in ${Math.round(avg * i)} min`;
      });
      count.textContent = `${queue.length} in line`;
    }

    function place(animate = false) {
      queue.forEach((item, i) => {
        const y = i * rowH;
        if (animate && !reduced) {
          gsap.to(item.el, {
            y,
            duration: 0.62,
            ease: "back.out(1.6)",
            delay: i * 0.05,
            overwrite: true,
          });
        } else gsap.set(item.el, { y });
      });
    }

    current = { el: patientElement(take(), true) };
    nowSlot.appendChild(current.el);

    for (let i = 0; i < 5; i++) {
      const person = take();
      const el = patientElement(person);
      el.classList.add(styles.queueRow);
      list.appendChild(el);
      queue.push({ el, person });
    }

    measure();
    updateQueue();
    place();
    seenRoll(seen, false);
    waitRoll(queue.length, false);
    avgRoll(avg, false);

    const tick = () => {
      const seconds = Math.max(0, Math.floor(gsap.ticker.time - calledAt));
      timer.textContent = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
    };
    gsap.ticker.add(tick);

    function callNext() {
      if (busy || !queue.length) return;
      busy = true;
      call.classList.add(styles.busy);

      const first = queue.shift();
      const old = current.el;
      const tl = gsap.timeline({
        onComplete: () => {
          busy = false;
          call.classList.remove(styles.busy);
        },
      });

      if (!reduced) {
        tl.to(call, { scale: 0.95, duration: 0.09 }, 0).to(call, { scale: 1, duration: 0.5, ease: "elastic.out(1,0.45)" }, 0.09);
        tl.to(
          old,
          {
            x: -26,
            opacity: 0,
            duration: 0.34,
            ease: "power2.in",
            onComplete: () => old.remove(),
          },
          0.04,
        );
        tl.to(
          first.el,
          {
            y: -rowH * 0.7,
            opacity: 0,
            scale: 0.97,
            duration: 0.4,
            ease: "power2.in",
            onComplete: () => first.el.remove(),
          },
          0.08,
        );
      } else {
        tl.to(
          [old, first.el],
          {
            opacity: 0,
            duration: 0.25,
            onComplete: () => {
              old.remove();
              first.el.remove();
            },
          },
          0,
        );
      }

      const promoted = patientElement(first.person, true);
      current = { el: promoted };
      tl.add(() => {
        old.remove();
        nowSlot.replaceChildren(promoted);
        calledAt = gsap.ticker.time;

        gsap.fromTo(promoted, reduced ? { opacity: 0 } : { y: 12, opacity: 0 }, {
          y: 0,
          opacity: 1,
          duration: reduced ? 0 : 0.55,
          ease: "back.out(1.5)",
        });
      }, 0.4);

      tl.add(() => {
        updateQueue();
        place(true);
      }, 0.16);

      tl.add(() => {
        seen += 1;
        avg = 11 + ((seen * 5) % 8);
        seenRoll(seen, true);
        waitRoll(queue.length, true);
        avgRoll(avg, true);
        updateQueue();
      }, 0.32);

      tl.add(() => {
        const person = take();
        const el = patientElement(person);
        el.classList.add(styles.queueRow);
        list.appendChild(el);
        queue.push({ el, person });
        const y = (queue.length - 1) * rowH;
        gsap.fromTo(el, { y: reduced ? y : y + rowH * 0.6, opacity: 0 }, { y, opacity: 1, duration: 0.7, ease: "back.out(1.6)" });
        waitRoll(queue.length, true);
        updateQueue();
      }, 1.15);
    }

    call.addEventListener("click", callNext);
    const resize = () => {
      measure();
      place();
    };
    window.addEventListener("resize", resize);

    return () => {
      call.removeEventListener("click", callNext);
      window.removeEventListener("resize", resize);
      gsap.ticker.remove(tick);
      gsap.killTweensOf(scope.querySelectorAll("*"));
    };
  }, []);

  return (
    <main
      className={styles.stage}
      ref={root}
    >
      <section
        className={styles.dash}
        aria-label='Clinic dashboard'
      >
        <header className={styles.top}>
          <div className={styles.hello}>
            <p
              className={styles.greeting}
              data-greet
            >
              Good morning,
            </p>
            <h1 className={styles.name}>Dr. Layla Haddad</h1>
            <p className={styles.meta}>
              <span data-date>Sunday, 6 December</span>
              <span className={styles.sep} />
              <span className={styles.room}>Family medicine, Room 3</span>
            </p>
          </div>
          <button
            className={styles.call}
            data-call
            type='button'
          >
            <span>Call next</span>
            <svg
              viewBox='0 0 16 16'
              aria-hidden='true'
            >
              <path d='M3 8h9M8.5 4.5 12 8l-3.5 3.5' />
            </svg>
          </button>
        </header>

        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Seen today</span>
            <span
              className={styles.statNum}
              aria-label='12'
            >
              <span
                className={styles.roll}
                data-roll='seen'
              />
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Waiting</span>
            <span
              className={styles.statNum}
              aria-label='5'
            >
              <span
                className={styles.roll}
                data-roll='waiting'
              />
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Avg. wait</span>
            <span
              className={styles.statNum}
              aria-label='14'
            >
              <span
                className={styles.roll}
                data-roll='avg'
              />
              <small>min</small>
            </span>
          </div>
        </div>

        <div className={styles.now}>
          <span className={styles.nowLabel}>Now seeing</span>
          <div
            className={styles.nowSlot}
            data-now-slot
            aria-live='polite'
          />
          <span
            className={styles.timer}
            data-timer
          >
            03:12
          </span>
        </div>

        <div className={styles.queue}>
          <div className={styles.queueHead}>
            <span>Waiting room</span>
            <span
              className={styles.queueCount}
              data-qcount
            >
              5 in line
            </span>
          </div>
          <ol
            className={styles.queueList}
            data-list
          />
        </div>
      </section>
    </main>
  );
}
