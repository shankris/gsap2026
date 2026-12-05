/* src/demos/cards-12-faq/Demo.jsx */

"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const topics = [
  {
    id: "fin",
    label: "Financing",
    icon: "financing",
    questions: [
      {
        question: "What rate can I get?",
        answer: "Rates start at 3.9% APR with approved credit. Your advisor locks it in before you sign.",
        facts: [
          <>
            <b>3.9%</b> APR from
          </>,
          <>
            <b>12 to 72</b> months
          </>,
        ],
      },
      {
        question: "Can I drive away with nothing down?",
        answer: "Yes, on most new models. A deposit lowers the monthly payment, but it is never required.",
        facts: [
          <>
            <b>$0</b> down
          </>,
          "Same-day approval",
        ],
      },
      {
        question: "Can I pay the loan off early?",
        answer: "Any time, with no fee. Extra payments go straight to the balance, not the interest.",
        facts: [
          <>
            <b>No</b> early fees
          </>,
        ],
      },
    ],
  },
  {
    id: "trade",
    label: "Trade-in",
    icon: "trade",
    questions: [
      {
        question: "How do you value my car?",
        answer: "A 20 minute check on the lot: mileage, tyres, service history and this week's market price.",
        facts: [
          <>
            <b>20 min</b> inspection
          </>,
          "Offer in writing",
        ],
      },
      {
        question: "What if I still owe money on it?",
        answer: "We pay off your lender directly and take the rest off the price of your next car.",
        facts: ["Payoff handled"],
      },
      {
        question: "How long is the offer good for?",
        answer: "Seven days or 300 more miles, whichever comes first. Bring the keys and it is done.",
        facts: [
          <>
            <b>7 days</b> guaranteed
          </>,
        ],
      },
    ],
  },
  {
    id: "war",
    label: "Warranty",
    icon: "warranty",
    questions: [
      {
        question: "What does the warranty cover?",
        answer: "Engine, gearbox, battery and electronics, parts and labour, at any Arvelle service bay.",
        facts: [
          <>
            <b>5 years</b>
          </>,
          <>
            <b>60,000</b> miles
          </>,
        ],
      },
      {
        question: "Is roadside help included?",
        answer: "Day and night for three years: towing, a flat tyre, a dead battery or keys locked inside.",
        facts: [
          <>
            <b>24/7</b> roadside
          </>,
        ],
      },
      {
        question: "Can I extend it later?",
        answer: "Up to the last month of cover. Two more years cost less than one big repair.",
        facts: [
          <>
            <b>+2 years</b> from $19/mo
          </>,
        ],
      },
    ],
  },
];

function TopicIcon({ type, className }) {
  if (type === "financing") {
    return (
      <svg
        className={className}
        data-topic-icon
        viewBox='0 0 24 24'
        aria-hidden='true'
      >
        <rect
          x='3.5'
          y='6'
          width='17'
          height='12'
          rx='2.6'
        />
        <path d='M3.5 10 H20.5 M7 14.4 H10.4' />
      </svg>
    );
  }

  if (type === "trade") {
    return (
      <svg
        className={className}
        data-topic-icon
        viewBox='0 0 24 24'
        aria-hidden='true'
      >
        <path d='M4.5 9 H18 M14.5 5.5 L18 9 L14.5 12.5' />
        <path d='M19.5 15 H6 M9.5 11.5 L6 15 L9.5 18.5' />
      </svg>
    );
  }

  return (
    <svg
      className={className}
      data-topic-icon
      viewBox='0 0 24 24'
      aria-hidden='true'
    >
      <path d='M12 3.6 L19 6.2 V11.4 C19 15.6 16.1 18.8 12 20.4 C7.9 18.8 5 15.6 5 11.4 V6.2 Z' />
      <path d='M9 11.9 L11.2 14 L15.2 9.9' />
    </svg>
  );
}

function PlusIcon() {
  return (
    <span
      className={styles.plus}
      data-plus
      aria-hidden='true'
    >
      <svg viewBox='0 0 24 24'>
        <path
          className={styles.plusHorizontal}
          d='M7 12 H17'
        />
        <path
          className={styles.plusVertical}
          data-plus-vertical
          d='M12 7 V17'
        />
      </svg>
    </span>
  );
}

export default function Demo() {
  const rootRef = useRef(null);
  const tabsRef = useRef([]);
  const pillRef = useRef(null);
  const shineRef = useRef(null);
  const listRef = useRef(null);
  const groupRefs = useRef([]);
  const askRef = useRef(null);
  const liveRef = useRef(null);

  const [activeTab, setActiveTab] = useState(0);
  const [openQuestion, setOpenQuestion] = useState(null);
  const [requestSent, setRequestSent] = useState(false);

  const activeTabRef = useRef(0);
  const openQuestionRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const BOUNCE = 0.72;
    const STAGGER = 0.055;
    const SLIDE = 26;
    const STRETCH = 0.16;

    const springEase = (zeta) => {
      const z = Math.min(Math.max(zeta, 0.2), 1.6);
      const w = 6.6 / Math.min(z, 1);

      if (z >= 1) {
        return (p) => (p >= 1 ? 1 : 1 - Math.exp(-w * p) * (1 + w * p));
      }

      const wd = w * Math.sqrt(1 - z * z);

      return (p) => (p >= 1 ? 1 : 1 - Math.exp(-z * w * p) * (Math.cos(wd * p) + ((z * w) / wd) * Math.sin(wd * p)));
    };

    const spring = springEase(BOUNCE);
    const $ = (selector, element = root) => element.querySelector(selector);
    const $$ = (selector, element = root) => Array.from(element.querySelectorAll(selector));

    const tabs = tabsRef.current;
    const groups = groupRefs.current;
    const list = listRef.current;
    const pill = pillRef.current;
    const shine = shineRef.current;

    const listeners = [];

    const addListener = (element, event, handler) => {
      element.addEventListener(event, handler);
      listeners.push({ element, event, handler });
    };

    const getRows = (group) => $$("[data-row]", group);
    const getCollapsedHeight = (group) => getRows(group).reduce((height, row) => height + $("[data-question]", row).offsetHeight, 0);

    const edge = { left: 0, right: 0 };

    const drawPill = () => {
      gsap.set(pill, {
        x: edge.left,
        width: Math.max(0, edge.right - edge.left),
      });
    };

    const pillTo = (index, animate = true) => {
      const tab = tabs[index];
      const left = tab.offsetLeft;
      const right = tab.offsetLeft + tab.offsetWidth;

      if (!animate || reduceMotion) {
        gsap.killTweensOf(edge);
        edge.left = left;
        edge.right = right;
        drawPill();
        return;
      }

      const movingRight = right > edge.right;

      gsap.to(edge, {
        [movingRight ? "right" : "left"]: movingRight ? right : left,
        duration: 0.5,
        ease: spring,
        overwrite: false,
        onUpdate: drawPill,
      });

      gsap.to(edge, {
        [movingRight ? "left" : "right"]: movingRight ? left : right,
        duration: 0.62,
        delay: STRETCH,
        ease: spring,
        overwrite: false,
        onUpdate: drawPill,
      });

      gsap.fromTo(
        shine,
        {
          xPercent: movingRight ? -110 : 180,
          opacity: 1,
        },
        {
          xPercent: movingRight ? 180 : -110,
          opacity: 0,
          duration: 0.8,
          ease: "power2.out",
          overwrite: true,
        },
      );
    };

    const closeAnswer = (row) => {
      if (!row) return;

      const button = $("[data-question]", row);
      const answer = $("[data-answer]", row);
      const inner = $("[data-inner]", row);
      const facts = $$("[data-fact]", inner);
      const vertical = $("[data-plus-vertical]", row);
      const group = row.closest("[data-group]");

      button.setAttribute("aria-expanded", "false");
      answer.setAttribute("aria-hidden", "true");

      gsap.to(list, {
        height: getCollapsedHeight(group),
        duration: 0.5,
        ease: "power2.inOut",
        overwrite: "auto",
      });

      gsap.killTweensOf([answer, inner, vertical, ...facts]);

      if (reduceMotion) {
        gsap.set(answer, { height: 0 });
        gsap.set(inner, { y: 0, opacity: 1 });
        gsap.set(vertical, { scaleY: 1 });
        return;
      }

      const tl = gsap.timeline();

      tl.to(
        inner,
        {
          y: -5,
          opacity: 0,
          duration: 0.2,
          ease: "power2.in",
        },
        0,
      );

      tl.to(
        answer,
        {
          height: 0,
          duration: 0.5,
          ease: "power2.inOut",
        },
        0,
      );

      tl.to(
        vertical,
        {
          scaleY: 1,
          duration: 0.3,
          ease: "power2.out",
        },
        0,
      );
    };

    const openAnswer = (row) => {
      const button = $("[data-question]", row);
      const answer = $("[data-answer]", row);
      const inner = $("[data-inner]", row);
      const vertical = $("[data-plus-vertical]", row);
      const facts = $$("[data-fact]", inner);
      const group = row.closest("[data-group]");

      const answerHeight = inner.scrollHeight;
      const collapsedHeight = getCollapsedHeight(group);

      button.setAttribute("aria-expanded", "true");
      answer.setAttribute("aria-hidden", "false");

      gsap.killTweensOf([answer, inner, vertical, ...facts]);

      gsap.to(list, {
        height: collapsedHeight + answerHeight,
        duration: 0.5,
        ease: "power2.inOut",
        overwrite: "auto",
      });

      if (reduceMotion) {
        gsap.set(answer, { height: answerHeight });
        gsap.set(inner, { y: 0, opacity: 1 });
        gsap.set(vertical, { scaleY: 0 });
        gsap.set(facts, { y: 0, opacity: 1 });
        return;
      }

      gsap.set(answer, { height: 0 });
      gsap.set(inner, { y: 8, opacity: 0 });
      gsap.set(facts, { y: 8, opacity: 0 });

      gsap
        .timeline()
        .to(
          answer,
          {
            height: answerHeight,
            duration: 0.5,
            ease: "power2.inOut",
          },
          0,
        )
        .to(
          inner,
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            ease: spring,
          },
          0.08,
        )
        .to(
          vertical,
          {
            scaleY: 0,
            duration: 0.35,
            ease: spring,
          },
          0,
        )
        .to(
          facts,
          {
            y: 0,
            opacity: 1,
            duration: 0.32,
            stagger: 0.1,
            ease: spring,
          },
          0.4,
        );
    };

    const closeOpenAnswer = () => {
      const row = openQuestionRef.current;
      if (!row) return;

      closeAnswer(row);
      openQuestionRef.current = null;
      setOpenQuestion(null);
    };

    const setTab = (index) => {
      if (index === activeTabRef.current) return;

      closeOpenAnswer();

      const direction = index > activeTabRef.current ? 1 : -1;
      const oldGroup = groups[activeTabRef.current];
      const nextGroup = groups[index];
      const oldRows = getRows(oldGroup);
      const nextRows = getRows(nextGroup);

      gsap.to(list, {
        height: getCollapsedHeight(nextGroup),
        duration: 0.78,
        ease: spring,
        overwrite: "auto",
      });

      activeTabRef.current = index;
      setActiveTab(index);

      tabs.forEach((tab, i) => {
        const selected = i === index;
        tab.classList.toggle(styles.tabOn, selected);
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
      });

      pillTo(index, true);

      if (liveRef.current) {
        liveRef.current.textContent = `${topics[index].label} questions`;
      }

      const icon = $("[data-topic-icon]", tabs[index]);

      if (!reduceMotion) {
        gsap.fromTo(
          icon,
          { scale: 0.78, rotation: -10 * direction },
          {
            scale: 1,
            rotation: 0,
            duration: 0.7,
            ease: spring,
            overwrite: true,
          },
        );
      }

      gsap.killTweensOf(oldRows);
      gsap.killTweensOf(nextRows);

      gsap.to(oldRows, {
        x: -direction * SLIDE * (reduceMotion ? 0 : 0.7),
        opacity: 0,
        duration: reduceMotion ? 0.2 : 0.26,
        ease: "power2.in",
        stagger: reduceMotion ? 0 : STAGGER * 0.6,
        onComplete: () => {
          if (activeTabRef.current !== index) return;

          gsap.set(oldGroup, { autoAlpha: 0 });
          gsap.set(oldRows, { x: 0, opacity: 1 });
        },
      });

      gsap.set(nextGroup, { autoAlpha: 1 });

      gsap.fromTo(
        nextRows,
        {
          x: direction * SLIDE * (reduceMotion ? 0 : 1),
          opacity: 0,
        },
        {
          x: 0,
          opacity: 1,
          duration: reduceMotion ? 0.3 : 0.82,
          ease: spring,
          stagger: reduceMotion ? 0 : STAGGER,
          delay: reduceMotion ? 0.15 : 0.16,
          overwrite: "auto",
        },
      );

      if (!reduceMotion) {
        const plusIcons = nextRows.map((row) => $("[data-plus]", row));

        gsap.fromTo(
          plusIcons,
          { scale: 0.7 },
          {
            scale: 1,
            duration: 0.7,
            ease: spring,
            stagger: STAGGER,
          },
        );
      }
    };

    const handleResize = () => {
      pillTo(activeTabRef.current, false);
      const activeGroup = groups[activeTabRef.current];
      const openRow = openQuestionRef.current;

      if (openRow) {
        const inner = $("[data-inner]", openRow);
        gsap.set(list, {
          height: getCollapsedHeight(activeGroup) + inner.scrollHeight,
        });
      } else {
        gsap.set(list, {
          height: getCollapsedHeight(activeGroup),
        });
      }
    };

    // Initialize the accordion.
    groups.forEach((group) => {
      $$("[data-row]", group).forEach((row) => {
        const answer = $("[data-answer]", row);
        const inner = $("[data-inner]", row);
        const vertical = $("[data-plus-vertical]", row);

        gsap.set(answer, { height: 0, overflow: "hidden" });
        gsap.set(inner, { y: 0, opacity: 1 });
        gsap.set(vertical, {
          scaleY: 1,
          transformOrigin: "50% 50%",
        });

        answer.setAttribute("aria-hidden", "true");
      });
    });

    gsap.set(list, {
      height: getCollapsedHeight(groups[0]),
    });

    gsap.set(groups, { autoAlpha: 0 });
    gsap.set(groups[0], { autoAlpha: 1 });

    groups.forEach((group) => {
      gsap.set(getRows(group), { x: 0, opacity: 1 });

      $$("[data-question]", group).forEach((button) => {
        addListener(button, "click", () => {
          const row = button.closest("[data-row]");

          if (openQuestionRef.current === row) {
            closeAnswer(row);
            openQuestionRef.current = null;
            setOpenQuestion(null);
            return;
          }

          if (openQuestionRef.current) {
            closeAnswer(openQuestionRef.current);
          }

          openQuestionRef.current = row;
          setOpenQuestion(row);
          openAnswer(row);
        });
      });
    });

    tabs.forEach((tab, index) => {
      addListener(tab, "click", () => setTab(index));

      addListener(tab, "keydown", (event) => {
        let next = activeTabRef.current;

        if (event.key === "ArrowRight") {
          next = (next + 1) % tabs.length;
        } else if (event.key === "ArrowLeft") {
          next = (next - 1 + tabs.length) % tabs.length;
        } else {
          return;
        }

        event.preventDefault();
        setTab(next);
        tabs[next].focus();
      });
    });

    pillTo(0, false);

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(root);

    document.fonts?.ready?.then(() => {
      if (root.isConnected) pillTo(activeTabRef.current, false);
    });

    return () => {
      resizeObserver.disconnect();

      listeners.forEach(({ element, event, handler }) => {
        element.removeEventListener(event, handler);
      });

      gsap.killTweensOf([pill, shine, list, ...groups, ...tabs]);
    };
  }, []);

  useEffect(() => {
    const button = askRef.current;
    if (!button) return;

    const rail = button.querySelector(`.${styles.askRail}`);
    const bg = button.querySelector(`.${styles.askBg}`);

    gsap.killTweensOf([rail, bg]);

    if (requestSent) {
      gsap.to(rail, {
        yPercent: -100,
        duration: 0.55,
        ease: "back.out(1.5)",
      });

      gsap.to(bg, {
        background: "linear-gradient(180deg, #4a72ff, #2b54e0 60%, #1a37a8)",
        duration: 0.3,
      });
    } else {
      gsap.to(rail, {
        yPercent: 0,
        duration: 0.45,
        ease: "power3.out",
      });

      gsap.to(bg, {
        background: "linear-gradient(180deg, #2a2f3b, #12151c 60%)",
        duration: 0.3,
      });
    }
  }, [requestSent]);

  return (
    <main
      className={styles.stage}
      ref={rootRef}
    >
      <section
        className={styles.faq}
        aria-label='Questions before you buy'
      >
        <span
          className={styles.sheen}
          aria-hidden='true'
        />

        <header className={styles.header}>
          <div className={styles.brand}>
            <svg
              className={styles.mark}
              viewBox='0 0 24 24'
              aria-hidden='true'
            >
              <path d='M6.2 17.4 L12 6.4 L17.8 17.4' />
              <path
                className={styles.markB}
                d='M8.9 13.6 H15.1'
              />
            </svg>

            <div>
              <h1 className={styles.title}>Questions before you buy</h1>
              <p className={styles.meta}>
                Arvelle Motors <span aria-hidden='true'>·</span> Showroom
              </p>
            </div>
          </div>

          <span className={styles.chip}>FAQ</span>
        </header>

        <div
          className={styles.tabs}
          role='tablist'
          aria-label='Topics'
        >
          <span
            className={styles.tabPill}
            ref={pillRef}
            aria-hidden='true'
          >
            <span
              className={styles.tabShine}
              ref={shineRef}
            />
          </span>

          {topics.map((topic, index) => (
            <button
              key={topic.id}
              ref={(el) => (tabsRef.current[index] = el)}
              className={`${styles.tab} ${index === activeTab ? styles.tabOn : ""}`}
              type='button'
              role='tab'
              id={`t-${topic.id}`}
              aria-selected={index === activeTab}
              aria-controls={`g-${topic.id}`}
              tabIndex={index === activeTab ? 0 : -1}
            >
              <TopicIcon
                type={topic.icon}
                className={styles.topicIcon}
                data-topic-icon
              />
              <span className={styles.tabLabel}>{topic.label}</span>
            </button>
          ))}
        </div>

        <div
          className={styles.list}
          ref={listRef}
        >
          {topics.map((topic, topicIndex) => (
            <div
              key={topic.id}
              className={styles.group}
              id={`g-${topic.id}`}
              role='tabpanel'
              aria-labelledby={`t-${topic.id}`}
              data-group
              ref={(el) => (groupRefs.current[topicIndex] = el)}
            >
              {topic.questions.map((item, questionIndex) => {
                const questionId = `q-${topic.id}-${questionIndex}`;
                const answerId = `a-${topic.id}-${questionIndex}`;

                return (
                  <div
                    className={styles.row}
                    data-row
                    key={questionId}
                  >
                    <button
                      className={styles.question}
                      data-question
                      type='button'
                      aria-expanded='false'
                      aria-controls={answerId}
                      id={questionId}
                    >
                      <span className={styles.questionText}>{item.question}</span>
                      <PlusIcon />
                    </button>

                    <div
                      className={styles.answer}
                      data-answer
                      id={answerId}
                      role='region'
                      aria-labelledby={questionId}
                    >
                      <div
                        className={styles.answerInner}
                        data-inner
                      >
                        <p className={styles.answerText}>{item.answer}</p>

                        <p className={styles.facts}>
                          {item.facts.map((fact, factIndex) => (
                            <span
                              className={styles.fact}
                              data-fact
                              key={factIndex}
                            >
                              {fact}
                            </span>
                          ))}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <footer className={styles.more}>
          <div className={styles.moreText}>
            <p className={styles.moreTitle}>Still have questions?</p>
            <p className={styles.moreSub}>An advisor replies in about 4 minutes.</p>
          </div>

          <button
            className={styles.askButton}
            type='button'
            ref={askRef}
            onClick={() => setRequestSent((sent) => !sent)}
          >
            <span
              className={styles.askBg}
              aria-hidden='true'
            />
            <span className={styles.askRail}>
              <span className={styles.askLine}>
                <span className={styles.askLabel}>Talk to us</span>
              </span>
              <span className={styles.askLine}>
                <svg
                  className={styles.askCheck}
                  viewBox='0 0 24 24'
                >
                  <path d='M6.5 12.4 L10.3 16 L17.6 8.4' />
                </svg>
                <span className={styles.askLabel}>Request sent</span>
              </span>
            </span>
          </button>
        </footer>
      </section>

      <p
        className={styles.sr}
        aria-live='polite'
        ref={liveRef}
      />
    </main>
  );
}
