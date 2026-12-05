"use client";

// src/demos/website-01/Demo.jsx

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import RollingNumber from "./components/RollingNumber";
import styles from "./Demo.module.css";

gsap.registerPlugin(ScrollTrigger);

const stats = [
  {
    id: "teams",
    label: "Teams worldwide",
    value: "12,400",
    suffix: "+",
    description: "The people and teams who rely on our platform to bring their best work together.",
    detail: "Growing every day",
  },
  {
    id: "uptime",
    label: "Platform uptime",
    value: "99.98",
    suffix: "%",
    description: "Reliable infrastructure that keeps teams connected and work moving around the clock.",
    detail: "Measured over the last 12 months",
  },
  {
    id: "countries",
    label: "Countries reached",
    value: "38",
    suffix: "",
    description: "A growing global community working together across borders, time zones, and cultures.",
    detail: "Across six continents",
  },
  {
    id: "rating",
    label: "Customer rating",
    value: "4.9",
    suffix: "/5",
    description: "A reflection of the experience our customers have with our product and our team.",
    detail: "Based on customer feedback",
  },
];
const indicatorClasses = [styles.tabIndicator0, styles.tabIndicator1, styles.tabIndicator2, styles.tabIndicator3];
export default function Demo() {
  const sectionRef = useRef(null);
  const triggerRef = useRef(null);
  const contentRef = useRef(null);
  const activeRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const activeStat = stats[activeIndex];

  const changeActive = useCallback((index) => {
    const nextIndex = Math.max(0, Math.min(stats.length - 1, index));

    if (activeRef.current === nextIndex) return;

    activeRef.current = nextIndex;
    setActiveIndex(nextIndex);
  }, []);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      triggerRef.current = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "+=300%",
        pin: true,
        scrub: false,
        anticipatePin: 1,
        onUpdate: (self) => {
          const nextIndex = Math.min(stats.length - 1, Math.floor(self.progress * stats.length));

          changeActive(nextIndex);
        },
      });
    }, sectionRef);

    return () => {
      triggerRef.current = null;
      ctx.revert();
    };
  }, [changeActive]);

  useLayoutEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    const elements = content.querySelectorAll("[data-animate]");

    gsap.fromTo(
      elements,
      {
        autoAlpha: 0,
        y: 20,
      },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        overwrite: true,
      },
    );
  }, [activeIndex]);

  const handleTabClick = (index) => {
    const trigger = triggerRef.current;

    if (!trigger) {
      changeActive(index);
      return;
    }

    const progress = index / (stats.length - 1);
    const target = trigger.start + (trigger.end - trigger.start) * progress;

    window.scrollTo({
      top: target,
      behavior: "smooth",
    });
  };

  return (
    <section
      ref={sectionRef}
      className={styles.section}
    >
      <div className={styles.container}>
        <header className={styles.header}>
          <a
            className={styles.brand}
            href='#website-stats'
          >
            <span className={styles.brandMark}>A</span>
            <span>Atelier</span>
          </a>

          <span className={styles.headerLabel}>Our impact in numbers</span>

          <span className={styles.headerRight}>
            <span className={styles.statusDot} />
            Live overview
          </span>
        </header>

        <main
          className={styles.main}
          id='website-stats'
        >
          <div className={styles.intro}>
            <span
              className={styles.eyebrow}
              data-animate
            >
              <span className={styles.eyebrowLine} />A little perspective
            </span>

            <h1
              className={styles.heading}
              data-animate
            >
              Good work.
              <br />
              <span>Real impact.</span>
            </h1>

            <p
              className={styles.introText}
              data-animate
            >
              Numbers tell part of the story. Here's a look at what we've built together.
            </p>
          </div>

          <div className={styles.statPanel}>
            <div className={styles.statTop}>
              <span
                className={styles.statCategory}
                data-animate
              >
                {activeStat.label}
              </span>

              <span className={styles.statCount}>
                <span className={styles.statCountActive}>{String(activeIndex + 1).padStart(2, "0")}</span>
                <span className={styles.statCountDivider}>/</span>
                <span>04</span>
              </span>
            </div>

            <div className={styles.numberArea}>
              <div className={styles.numberRow}>
                <RollingNumber
                  value={activeStat.value}
                  className={styles.number}
                />
                {activeStat.suffix && <span className={styles.suffix}>{activeStat.suffix}</span>}
              </div>

              <div className={styles.numberUnderline} />
            </div>

            <div
              className={styles.statBottom}
              ref={contentRef}
            >
              <p
                className={styles.description}
                data-animate
                key={activeStat.id}
              >
                {activeStat.description}
              </p>

              <span
                className={styles.detail}
                data-animate
              >
                {activeStat.detail}
              </span>
            </div>

            <div
              className={styles.decorativeCircle}
              aria-hidden='true'
            >
              <span />
              <span />
              <span />
            </div>
          </div>
        </main>

        <footer className={styles.footer}>
          <div className={styles.footerLeft}>
            <span className={styles.scrollIcon}>
              <ArrowDown size={14} />
            </span>
            <span>Scroll to explore</span>
          </div>

          <nav
            className={styles.tabs}
            aria-label='Statistics'
          >
            {stats.map((stat, index) => (
              <button
                key={stat.id}
                type='button'
                className={`${styles.tab} ${activeIndex === index ? styles.tabActive : ""}`}
                onClick={() => handleTabClick(index)}
                aria-current={activeIndex === index ? "step" : undefined}
              >
                <span className={styles.tabNumber}>{String(index + 1).padStart(2, "0")}</span>
                <span className={styles.tabLabel}>{stat.id}</span>
              </button>
            ))}
            <span className={`${styles.tabIndicator} ${indicatorClasses[activeIndex]}`} />
          </nav>

          <a
            className={styles.footerLink}
            href='#website-stats'
          >
            <span>Explore</span>
            <ArrowUpRight size={15} />
          </a>
        </footer>
      </div>
    </section>
  );
}
