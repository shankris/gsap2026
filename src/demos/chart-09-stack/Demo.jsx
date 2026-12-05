/* src/demos/chart-09-stack/Demo.jsx */

"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const channels = [
  { id: "organic", label: "Organic", color: "organic", ink: "#2433b5" },
  { id: "paid", label: "Paid", color: "paid", ink: "#4a58c9" },
  { id: "referral", label: "Referral", color: "referral", ink: "#5f68a8" },
];

const weeks = [
  { label: "Aug 3", organic: 312, paid: 148, referral: 64 },
  { label: "Aug 10", organic: 328, paid: 162, referral: 71 },
  { label: "Aug 17", organic: 301, paid: 171, referral: 82 },
  { label: "Aug 24", organic: 344, paid: 139, referral: 77 },
  { label: "Aug 31", organic: 362, paid: 184, referral: 69 },
  { label: "Sep 7", organic: 355, paid: 196, referral: 88 },
  { label: "Sep 14", organic: 381, paid: 177, referral: 94 },
  { label: "Sep 21", organic: 392, paid: 205, referral: 91 },
  { label: "Sep 28", organic: 374, paid: 221, referral: 103 },
  { label: "Oct 5", organic: 408, paid: 214, referral: 112 },
  { label: "Oct 12", organic: 421, paid: 238, referral: 108 },
  { label: "Oct 19", organic: 436, paid: 251, referral: 121 },
];

const formatNumber = (number) => Math.round(number).toLocaleString("en-US");

function RollingNumber({ value }) {
  const containerRef = useRef(null);
  const previousValue = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const digits = String(value).split("");
    const previousDigits = previousValue.current;

    const digitElements = [...container.querySelectorAll("[data-roll-digit]")];

    digitElements.forEach((element, index) => {
      const digit = Number(digits[index]);
      const track = element.querySelector("[data-roll-track]");

      gsap.killTweensOf(track);

      if (previousDigits === null) {
        gsap.set(track, { y: `-${digit * 10}%` });
        return;
      }

      const previousDigit = Number(previousDigits[index]);

      gsap.fromTo(
        track,
        { y: `-${previousDigit * 10}%` },
        {
          y: `-${digit * 10}%`,
          duration: 0.65,
          delay: index * 0.035,
          ease: "power3.inOut",
          overwrite: true,
        },
      );
    });

    previousValue.current = digits.join("");
  }, [value]);

  const digits = String(value).split("");

  return (
    <span
      className={styles.rollingNumber}
      ref={containerRef}
      aria-label={formatNumber(value)}
    >
      {digits.map((digit, index) => {
        if (digit === ",") {
          return (
            <span
              className={styles.rollComma}
              key={`comma-${index}`}
            >
              ,
            </span>
          );
        }

        return (
          <span
            className={styles.rollDigit}
            data-roll-digit
            key={`digit-${index}`}
          >
            <span
              className={styles.rollTrack}
              data-roll-track
            >
              {Array.from({ length: 10 }, (_, number) => (
                <span key={number}>{number}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}

export default function Demo() {
  const chartRef = useRef(null);
  const tooltipRef = useRef(null);
  const barsRef = useRef(null);
  const activeRef = useRef({
    organic: true,
    paid: true,
    referral: true,
  });
  const hoverRef = useRef(-1);
  const [activeChannels, setActiveChannels] = useState(activeRef.current);
  const [hoveredIndex, setHoveredIndex] = useState(-1);

  const getWeekTotal = (week, active = activeRef.current) => channels.reduce((sum, channel) => sum + (active[channel.id] ? week[channel.id] : 0), 0);

  const grandTotal = weeks.reduce((sum, week) => sum + getWeekTotal(week), 0);

  useEffect(() => {
    const chart = chartRef.current;
    const bars = barsRef.current;
    const tooltip = tooltipRef.current;

    if (!chart || !bars || !tooltip) return;

    const columns = [...bars.querySelectorAll("[data-week-index]")];
    const tooltipRows = [...tooltip.querySelectorAll("[data-tooltip-row]")];
    const tooltipMix = [...tooltip.querySelectorAll("[data-tooltip-mix]")];

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let chartHeight = chart.clientHeight;

    const getScale = () => {
      let max = 0;

      weeks.forEach((week) => {
        max = Math.max(max, getWeekTotal(week));
      });

      return (chartHeight - 6) / (max * 1.06);
    };

    const getTargets = () => {
      const scale = getScale();
      const visibleChannels = channels.map((channel) => activeRef.current[channel.id]);
      const topIndex = visibleChannels.lastIndexOf(true);

      return weeks.map((week) =>
        channels.map((channel, channelIndex) => {
          const visible = activeRef.current[channel.id];

          return {
            height: visible ? week[channel.id] * scale : 0,
            marginBottom: visible && channelIndex > 0 && visibleChannels.slice(0, channelIndex).some(Boolean) ? 2 : 0,
            top: channelIndex === topIndex,
          };
        }),
      );
    };

    const layoutBars = (animate, from = weeks.length - 1) => {
      const targets = getTargets();

      columns.forEach((column, weekIndex) => {
        const segments = [...column.querySelectorAll("[data-segment]")];

        segments.forEach((segment, channelIndex) => {
          const target = targets[weekIndex][channelIndex];

          segment.classList.toggle("isTop", target.top);

          const values = {
            height: target.height,
            marginBottom: target.marginBottom,
          };

          if (!animate || reducedMotion) {
            gsap.set(segment, values);
          } else {
            gsap.to(segment, {
              ...values,
              duration: 0.6,
              ease: "back.out(1.25)",
              delay: Math.abs(weekIndex - from) * 0.018,
              overwrite: "auto",
            });
          }
        });
      });
    };

    const fillTooltip = (index) => {
      const week = weeks[index];
      const total = getWeekTotal(week);

      tooltip.querySelector("[data-tooltip-week]").textContent = `Week of ${week.label}`;

      tooltipRows.forEach((row, channelIndex) => {
        const channel = channels[channelIndex];
        const value = activeRef.current[channel.id] ? week[channel.id] : 0;

        row.querySelector("b").textContent = formatNumber(value);
        row.classList.toggle(styles.tooltipRowOff, !activeRef.current[channel.id]);

        gsap.to(tooltipMix[channelIndex], {
          flexGrow: activeRef.current[channel.id] ? week[channel.id] : 0.0001,
          duration: reducedMotion ? 0 : 0.35,
          ease: "power3.out",
        });
      });

      tooltip.querySelector("[data-tooltip-total]").textContent = formatNumber(total);
    };

    const placeTooltip = (index, snap = false) => {
      const chartRect = chart.getBoundingClientRect();
      const columnRect = columns[index].getBoundingClientRect();
      const stack = columns[index].querySelector("[data-stack]");
      const stackRect = stack.getBoundingClientRect();

      const tipWidth = tooltip.offsetWidth;
      const tipHeight = tooltip.offsetHeight;

      let x = columnRect.right - chartRect.left + 8;

      // Move to the left of the bar if there isn't enough room.
      if (x + tipWidth > chartRect.width - 4) {
        x = columnRect.left - chartRect.left - tipWidth - 8;
      }

      // Keep the tooltip inside the chart vertically.
      const y = Math.max(0, Math.min(stackRect.top - chartRect.top - tipHeight - 6, chartRect.height - tipHeight));

      if (snap || reducedMotion) {
        gsap.set(tooltip, { x, y });
      } else {
        gsap.to(tooltip, {
          x,
          y,
          duration: 0.3,
          ease: "power3.out",
          overwrite: "auto",
        });
      }
    };

    const setHover = (index) => {
      if (index === hoverRef.current) return;

      const previous = hoverRef.current;
      hoverRef.current = index;
      setHoveredIndex(index);

      columns.forEach((column, columnIndex) => {
        const stack = column.querySelector("[data-stack]");
        const track = column.querySelector("[data-track]");

        gsap.to(stack, {
          opacity: index < 0 || columnIndex === index ? 1 : 0.38,
          duration: 0.25,
          ease: "power2.out",
          overwrite: "auto",
        });

        gsap.to(track, {
          opacity: columnIndex === index ? 1 : 0,
          duration: 0.25,
          overwrite: "auto",
        });
      });

      if (index < 0) {
        gsap.to(tooltip, {
          autoAlpha: 0,
          scale: 0.96,
          duration: 0.2,
          ease: "power2.out",
          overwrite: true,
        });
        return;
      }

      fillTooltip(index);
      placeTooltip(index, previous < 0);

      if (previous < 0) {
        gsap.fromTo(
          tooltip,
          {
            autoAlpha: 0,
            scale: reducedMotion ? 1 : 0.94,
          },
          {
            autoAlpha: 1,
            scale: 1,
            duration: 0.28,
            ease: "back.out(1.6)",
            transformOrigin: "0% 50%",
            overwrite: true,
          },
        );
      }

      if (!reducedMotion) {
        gsap.fromTo(
          columns[index].querySelector("[data-stack]"),
          { y: 0 },
          {
            y: -2,
            duration: 0.18,
            ease: "power2.out",
            yoyo: true,
            repeat: 1,
          },
        );
      }
    };
    const indexAt = (clientX) => {
      for (let index = 0; index < columns.length; index++) {
        const rect = columns[index].getBoundingClientRect();

        if (clientX >= rect.left - 5 && clientX <= rect.right + 5) {
          return index;
        }
      }

      return -1;
    };

    const handlePointerMove = (event) => {
      if (event.pointerType === "touch") return;

      const index = indexAt(event.clientX);

      if (index >= 0) {
        setHover(index);
      } else {
        setHover(-1);
      }
    };

    const handlePointerLeave = () => setHover(-1);

    chart.addEventListener("pointermove", handlePointerMove);
    chart.addEventListener("pointerleave", handlePointerLeave);

    const handleResize = () => {
      chartHeight = chart.clientHeight;
      layoutBars(false);

      if (hoverRef.current >= 0) {
        placeTooltip(hoverRef.current, true);
      }
    };

    window.addEventListener("resize", handleResize);

    layoutBars(false);

    return () => {
      chart.removeEventListener("pointermove", handlePointerMove);
      chart.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("resize", handleResize);
      gsap.killTweensOf(tooltip);
      columns.forEach((column) => {
        gsap.killTweensOf(column.querySelector("[data-stack]"));
        gsap.killTweensOf(column.querySelector("[data-track]"));
        column.querySelectorAll("[data-segment]").forEach((segment) => {
          gsap.killTweensOf(segment);
        });
      });
    };
  }, []);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;

    const bars = [...chart.querySelectorAll("[data-week-index]")];

    let chartHeight = chart.clientHeight;

    const updateBars = () => {
      chartHeight = chart.clientHeight;

      const max = Math.max(...weeks.map((week) => getWeekTotal(week, activeChannels)));

      const scale = (chartHeight - 6) / (max * 1.06);

      bars.forEach((bar, weekIndex) => {
        const week = weeks[weekIndex];
        const segments = [...bar.querySelectorAll("[data-segment]")];

        const visible = channels.map((channel) => activeChannels[channel.id]);
        const topIndex = visible.lastIndexOf(true);

        segments.forEach((segment, channelIndex) => {
          const channel = channels[channelIndex];
          const isVisible = activeChannels[channel.id];

          gsap.to(segment, {
            height: isVisible ? week[channel.id] * scale : 0,
            marginBottom: isVisible && channelIndex > 0 && visible.slice(0, channelIndex).some(Boolean) ? 2 : 0,
            duration: 0.6,
            ease: "back.out(1.25)",
            overwrite: "auto",
          });

          segment.classList.toggle("isTop", channelIndex === topIndex);
        });
      });
    };

    updateBars();
  }, [activeChannels]);

  const toggleChannel = (id) => {
    const activeCount = Object.values(activeChannels).filter(Boolean).length;

    if (activeChannels[id] && activeCount === 1) return;

    const next = {
      ...activeChannels,
      [id]: !activeChannels[id],
    };

    activeRef.current = next;
    setActiveChannels(next);
  };

  const handleTooltipContent = (index) => {
    if (index < 0) return null;

    const week = weeks[index];
    const visibleChannels = channels.filter((channel) => activeChannels[channel.id]);

    const total = visibleChannels.reduce((sum, channel) => sum + week[channel.id], 0);

    return { week, visibleChannels, total };
  };

  const tooltipData = handleTooltipContent(hoveredIndex);

  return (
    <main className={styles.stage}>
      <section
        className={styles.card}
        aria-label='Signups by channel'
      >
        <header className={styles.cardHead}>
          <div>
            <h1 className={styles.cardTitle}>Signups by channel</h1>
            <p className={styles.cardSub}>Kestrin · last 12 weeks</p>
          </div>

          <button
            className={styles.cardRange}
            type='button'
            tabIndex={-1}
            aria-hidden='true'
          >
            12 weeks
            <svg
              viewBox='0 0 12 12'
              aria-hidden='true'
            >
              <path d='M3 4.6 6 7.6l3-3' />
            </svg>
          </button>
        </header>

        <div className={styles.total}>
          <p className={styles.totalNum}>
            <RollingNumber value={grandTotal} />
          </p>

          <p className={styles.totalDelta}>
            <svg
              viewBox='0 0 12 12'
              aria-hidden='true'
            >
              <path d='M3 8.4 8.4 3M4.4 3h4v4' />
            </svg>
            <span>+12.4%</span>
          </p>

          <p className={styles.totalVs}>vs previous 12 weeks</p>
        </div>

        <div
          className={styles.legend}
          role='group'
          aria-label='Channels'
        >
          {channels.map((channel) => (
            <button
              className={`${styles.chip} ${styles[channel.color]} ${activeChannels[channel.id] ? "" : styles.chipOff}`}
              type='button'
              key={channel.id}
              aria-pressed={activeChannels[channel.id]}
              onClick={() => toggleChannel(channel.id)}
            >
              <svg
                className={styles.chipCheck}
                viewBox='0 0 12 12'
                aria-hidden='true'
              >
                <path d='m2.5 6 2.2 2.2 4.8-4.8' />
              </svg>
              {channel.label}
            </button>
          ))}
        </div>

        <div
          className={styles.chart}
          ref={chartRef}
        >
          <div
            className={styles.chartGrid}
            aria-hidden='true'
          >
            <span />
            <span />
            <span />
            <span />
          </div>

          <div
            className={styles.chartBars}
            ref={barsRef}
          >
            {weeks.map((week, index) => (
              <div
                className={styles.col}
                key={week.label}
                data-week-index={index}
              >
                <div
                  className={styles.colTrack}
                  data-track
                />

                <div
                  className={styles.colStack}
                  data-stack
                >
                  {channels.map((channel) => (
                    <span
                      key={channel.id}
                      className={`${styles.seg} ${styles[`seg${channel.label}`]}`}
                      data-segment
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div
            className={styles.tooltip}
            ref={tooltipRef}
            aria-hidden='true'
          >
            <p
              className={styles.tooltipWeek}
              data-tooltip-week
            >
              Week of Aug 3
            </p>

            <div className={styles.tooltipMix}>
              {channels.map((channel) => (
                <i
                  key={channel.id}
                  className={styles[`mix${channel.label}`]}
                  data-tooltip-mix
                />
              ))}
            </div>

            <div className={styles.tooltipRows}>
              {channels.map((channel) => (
                <p
                  className={styles.tooltipRow}
                  key={channel.id}
                  data-tooltip-row
                >
                  <span>{channel.label}</span>
                  <b>0</b>
                </p>
              ))}
            </div>

            <p className={styles.tooltipTotal}>
              <span>Total</span>
              <b data-tooltip-total>0</b>
            </p>
          </div>
        </div>

        <div className={styles.axis}>
          {weeks.map((week, index) => (
            <span
              key={week.label}
              className={hoveredIndex === index ? styles.axisOn : ""}
            >
              {index % 2 === 0 || hoveredIndex === index ? week.label : ""}
            </span>
          ))}
        </div>
      </section>
    </main>
  );
}
