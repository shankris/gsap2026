"use client";

// src/demos/cards-09-flip/Demo.jsx

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const dishes = [
  {
    name: "Saffron risotto",
    price: "€16",
    note: "Served warm",
    hot: true,
    photo: "risotto.jpg",
    ingredients: [
      ["grain", "Carnaroli rice"],
      ["spark", "Saffron threads"],
      ["tomato", "Roast tomato"],
      ["cheese", "Aged parmesan"],
    ],
    tags: ["Dairy"],
  },
  {
    name: "Seared salmon",
    price: "€22",
    note: "Line caught",
    hot: true,
    photo: "salmone.jpg",
    ingredients: [
      ["fish", "Salmon fillet"],
      ["lemon", "Lemon wedge"],
      ["leaf", "Garden leaves"],
      ["tomato", "Cherry tomatoes"],
    ],
    tags: ["Fish"],
  },
  {
    name: "Tomato & mozzarella",
    price: "€12",
    note: "Served cold",
    hot: false,
    photo: "pomodori.jpg",
    ingredients: [
      ["tomato", "Sliced tomatoes"],
      ["cheese", "Mozzarella"],
      ["leaf", "Basil"],
      ["drop", "Olive oil"],
    ],
    tags: ["Dairy"],
  },
  {
    name: "Lemon tart",
    price: "€9",
    note: "Baked today",
    hot: false,
    photo: "crostata.jpg",
    ingredients: [
      ["lemon", "Lemon curd"],
      ["grain", "Shortcrust"],
      ["egg", "Meringue"],
      ["drop", "Butter"],
    ],
    tags: ["Gluten", "Egg", "Dairy"],
  },
];

const ICONS = {
  grain: [{ d: "M8 14.2V5.6" }, { d: "M8 7.4c-1.8-.2-2.9-1.3-3.1-3.1 1.8.2 2.9 1.3 3.1 3.1Z", accent: true }, { d: "M8 7.4c1.8-.2 2.9-1.3 3.1-3.1-1.8.2-2.9 1.3-3.1 3.1Z", accent: true }, { d: "M8 10.6c-1.8-.2-2.9-1.3-3.1-3.1 1.8.2 2.9 1.3 3.1 3.1Z" }, { d: "M8 10.6c1.8-.2 2.9-1.3 3.1-3.1-1.8.2-2.9 1.3-3.1 3.1Z" }],
  spark: [{ d: "M8 2.2c.5 3.1 1.6 4.2 4.7 4.7-3.1.5-4.2 1.6-4.7 4.7-.5-3.1-1.6-4.2-4.7-4.7 3.1-.5 4.2-1.6 4.7-4.7Z", accent: true }, { d: "M12.4 11.2v2.6M11.1 12.5h2.6" }],
  cheese: [{ d: "M2.6 11.6 13.4 7.2v4.4Z" }, { d: "M2.6 11.6v1.8h10.8v-1.8" }, { tag: "circle", cx: 8.6, cy: 10.4, r: 0.9, accent: true }, { tag: "circle", cx: 11.4, cy: 9.6, r: 0.6 }],
  drop: [{ d: "M8 2.6c2.4 3 3.6 5 3.6 6.8a3.6 3.6 0 0 1-7.2 0C4.4 7.6 5.6 5.6 8 2.6Z", accent: true }, { d: "M6.4 9.8a1.6 1.6 0 0 0 1.4 1.5" }],
  fish: [{ d: "M2.4 8c2-2.6 4.6-3.6 7.2-3 1.4.3 2.6 1.2 3.4 3-.8 1.8-2 2.7-3.4 3-2.6.6-5.2-.4-7.2-3Z" }, { d: "M13 8l1.4-2v4Z", accent: true }, { tag: "circle", cx: 5.4, cy: 7.4, r: 0.5 }],
  lemon: [
    { tag: "circle", cx: 8, cy: 8, r: 5.4 },
    { d: "M8 2.6v10.8M3.3 5.3l9.4 5.4M3.3 10.7l9.4-5.4", accent: true },
  ],
  leaf: [{ d: "M3.2 12.8C3.2 6.6 6.6 3.2 12.8 3.2c0 6.2-3.4 9.6-9.6 9.6Z", accent: true }, { d: "M3.2 12.8 9.4 6.6" }],
  tomato: [{ tag: "circle", cx: 8, cy: 9, r: 4.8, accent: true }, { d: "M8 4.2c-.6-1-1.6-1.4-2.6-1.2M8 4.2c.8-.9 1.8-1.1 2.8-.8" }],
  egg: [{ d: "M8 2.4c2.6 0 4.4 3.6 4.4 6.4a4.4 4.4 0 0 1-8.8 0c0-2.8 1.8-6.4 4.4-6.4Z", accent: true }],
};

function IngredientIcon({ type }) {
  return (
    <svg
      viewBox='0 0 16 16'
      aria-hidden='true'
    >
      {ICONS[type].map((shape, index) => {
        const className = shape.accent ? styles.iconAccent : undefined;

        if (shape.tag === "circle") {
          return (
            <circle
              key={index}
              className={className}
              cx={shape.cx}
              cy={shape.cy}
              r={shape.r}
            />
          );
        }

        return (
          <path
            key={index}
            className={className}
            d={shape.d}
          />
        );
      })}
    </svg>
  );
}

function Steam() {
  return (
    <svg
      className={styles.steam}
      viewBox='0 0 120 120'
      aria-hidden='true'
    >
      <path d='M50 34c-3-4 3-6 0-10s3-6 0-10' />
      <path d='M62 32c-3-4 3-6 0-10s3-6 0-10' />
      <path d='M74 34c-3-4 3-6 0-10s3-6 0-10' />
    </svg>
  );
}

function TurnIcon() {
  return (
    <svg
      viewBox='0 0 16 16'
      aria-hidden='true'
    >
      <path d='M3 8a5 5 0 0 1 8.6-3.5L13 6' />
      <path d='M13 2.8V6h-3.2' />
      <path d='M13 8a5 5 0 0 1-8.6 3.5L3 10' />
    </svg>
  );
}

function DishCard({ dish, index }) {
  return (
    <div className={styles.slot}>
      <span
        className={styles.shadow}
        data-shadow
      />

      <button
        className={styles.dish}
        type='button'
        data-dish
        aria-pressed='false'
        aria-label={`${dish.name}, ${dish.price}. Show ingredients`}
      >
        <span
          className={styles.dishInner}
          data-inner
        >
          <span className={`${styles.face} ${styles.front}`}>
            <span className={styles.plate}>
              <span
                className={styles.plateTurn}
                data-plate
              >
                <img
                  className={styles.photo}
                  src={`/demos/cards-09-flip/${dish.photo}`}
                  alt={dish.name}
                  width='560'
                  height='560'
                  draggable='false'
                />
                <span
                  className={styles.plateRim}
                  aria-hidden='true'
                />
                {dish.hot && <Steam />}
              </span>
            </span>

            <span className={styles.frontText}>
              <span className={styles.frontName}>{dish.name}</span>
              <span className={styles.frontRow}>
                <span>{dish.price}</span>
                <span className={styles.frontTurn}>
                  <TurnIcon />
                  <span>Inside</span>
                </span>
              </span>
            </span>

            <span
              className={styles.sheen}
              data-sheen
            />
          </span>

          <span
            className={`${styles.face} ${styles.back}`}
            aria-hidden='true'
          >
            <p className={styles.backName}>{dish.name}</p>
            <p className={styles.backLabel}>What’s in it</p>

            <ul className={styles.ingredients}>
              {dish.ingredients.map(([icon, name]) => (
                <li
                  className={styles.ingredient}
                  data-ingredient
                  key={name}
                >
                  <IngredientIcon type={icon} />
                  <span>{name}</span>
                </li>
              ))}
            </ul>

            <span className={styles.tags}>
              {dish.tags.map((tag) => (
                <span
                  className={styles.tag}
                  data-tag
                  key={tag}
                >
                  {tag}
                </span>
              ))}
            </span>

            <span className={styles.backFoot}>
              <span
                className={styles.backPrice}
                data-price
              >
                {dish.price}
              </span>
              <span className={styles.backNote}>{dish.note}</span>
            </span>
          </span>
        </span>
      </button>
    </div>
  );
}

export default function Demo() {
  const containerRef = useRef(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const cardElements = Array.from(container.querySelectorAll("[data-dish]"));

    const cards = cardElements.map((element, index) => ({
      element,
      inner: element.querySelector("[data-inner]"),
      plate: element.querySelector("[data-plate]"),
      sheen: element.querySelector("[data-sheen]"),
      shadow: element.parentElement.querySelector("[data-shadow]"),
      ingredients: Array.from(element.querySelectorAll("[data-ingredient]")),
      tags: Array.from(element.querySelectorAll("[data-tag]")),
      price: element.querySelector("[data-price]"),
      open: false,
      dwell: null,
      flip: null,
      tiltX: null,
      tiltY: null,
    }));

    const TILT = 12;
    const DWELL = 0.32;
    const FLIP = 0.85;
    const BOUNCE = 1.6;

    cards.forEach((card) => {
      card.tiltX = gsap.quickTo(card.element, "rotationX", {
        duration: 0.5,
        ease: "power3.out",
      });

      card.tiltY = gsap.quickTo(card.element, "rotationY", {
        duration: 0.5,
        ease: "power3.out",
      });
    });

    function setTilt(card, pointerX, pointerY) {
      if (reducedMotion) return;

      const bounds = card.element.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (pointerX - bounds.left) / bounds.width)) - 0.5;
      const y = Math.min(1, Math.max(0, (pointerY - bounds.top) / bounds.height)) - 0.5;

      card.tiltX(-y * TILT);
      card.tiltY(x * TILT);

      gsap.to(card.sheen, {
        backgroundPosition: `${50 - x * 60}% 0`,
        opacity: 1,
        duration: 0.4,
        overwrite: "auto",
      });

      gsap.to(card.shadow, {
        x: x * 10,
        scaleX: 1 + Math.abs(x) * 0.08,
        duration: 0.5,
        overwrite: "auto",
      });
    }

    function resetTilt(card) {
      if (reducedMotion) return;

      gsap.to(card.element, {
        rotationX: 0,
        rotationY: 0,
        duration: 1.1,
        ease: "elastic.out(1, 0.45)",
        overwrite: "auto",
      });

      gsap.to(card.sheen, {
        opacity: 0,
        duration: 0.5,
        overwrite: "auto",
      });

      gsap.to(card.shadow, {
        x: 0,
        scaleX: 1,
        duration: 0.8,
        ease: "power3.out",
        overwrite: "auto",
      });
    }

    function openCard(card) {
      if (card.open) return;

      card.open = true;
      card.element.setAttribute("aria-pressed", "true");

      card.flip?.kill();

      if (reducedMotion) {
        gsap.set(card.inner, { rotationY: 180 });
        return;
      }

      card.flip = gsap
        .timeline()
        .to(
          card.plate,
          {
            rotation: 14,
            scale: 0.96,
            duration: 0.28,
            ease: "power2.out",
          },
          0,
        )
        .to(
          card.shadow,
          {
            scaleX: 0.82,
            opacity: 0.7,
            duration: FLIP * 0.5,
            ease: "power2.in",
          },
          0.06,
        )
        .to(
          card.inner,
          {
            rotationY: 180,
            duration: FLIP,
            ease: `back.out(${BOUNCE})`,
          },
          0.06,
        )
        .to(
          card.shadow,
          {
            scaleX: 1,
            opacity: 1,
            duration: FLIP * 0.6,
            ease: "power3.out",
          },
          0.06 + FLIP * 0.5,
        )
        .fromTo(
          card.ingredients,
          { x: -6, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.36,
            stagger: 0.06,
            ease: "power3.out",
          },
          0.06 + FLIP * 0.42,
        )
        .fromTo(
          card.tags,
          { scale: 0.7, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.4,
            stagger: 0.05,
            ease: "back.out(2.6)",
          },
          0.06 + FLIP * 0.62,
        )
        .fromTo(
          card.price,
          { y: 6, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.42,
            ease: "back.out(2)",
          },
          0.06 + FLIP * 0.66,
        )
        .set(card.plate, { rotation: 0, scale: 1 });
    }

    function closeCard(card) {
      if (!card.open) return;

      card.open = false;
      card.element.setAttribute("aria-pressed", "false");

      card.flip?.kill();

      if (reducedMotion) {
        gsap.set(card.inner, { rotationY: 0 });
        return;
      }

      card.flip = gsap
        .timeline()
        .to(
          card.inner,
          {
            rotationY: 0,
            duration: FLIP * 0.9,
            ease: `back.out(${BOUNCE * 0.8})`,
          },
          0,
        )
        .to(
          card.shadow,
          {
            scaleX: 0.84,
            opacity: 0.75,
            duration: FLIP * 0.4,
            ease: "power2.in",
          },
          0,
        )
        .to(
          card.shadow,
          {
            scaleX: 1,
            opacity: 1,
            duration: FLIP * 0.6,
            ease: "power3.out",
          },
          FLIP * 0.4,
        )
        .fromTo(
          card.plate,
          { rotation: -10 },
          {
            rotation: 0,
            duration: 0.9,
            ease: "elastic.out(1, 0.5)",
          },
          FLIP * 0.42,
        );
    }

    function handlePointerEnter(card, event) {
      if (event.pointerType !== "mouse") return;

      setTilt(card, event.clientX, event.clientY);

      card.dwell?.kill();
      card.dwell = gsap.delayedCall(DWELL, () => openCard(card));
    }

    function handlePointerMove(card, event) {
      if (event.pointerType === "mouse") {
        setTilt(card, event.clientX, event.clientY);
      }
    }

    function handlePointerLeave(card, event) {
      if (event.pointerType !== "mouse") return;

      card.dwell?.kill();
      resetTilt(card);
      closeCard(card);
    }

    function handleClick(card) {
      if (card.open) {
        closeCard(card);
        return;
      }

      cards.forEach((otherCard) => {
        if (otherCard !== card) closeCard(otherCard);
      });

      openCard(card);
    }

    const cleanups = [];

    cards.forEach((card) => {
      const onEnter = (event) => handlePointerEnter(card, event);
      const onMove = (event) => handlePointerMove(card, event);
      const onLeave = (event) => handlePointerLeave(card, event);
      const onClick = () => handleClick(card);

      card.element.addEventListener("pointerenter", onEnter);
      card.element.addEventListener("pointermove", onMove);
      card.element.addEventListener("pointerleave", onLeave);
      card.element.addEventListener("click", onClick);

      cleanups.push(() => {
        card.element.removeEventListener("pointerenter", onEnter);
        card.element.removeEventListener("pointermove", onMove);
        card.element.removeEventListener("pointerleave", onLeave);
        card.element.removeEventListener("click", onClick);

        card.dwell?.kill();
        card.flip?.kill();
      });
    });

    // Subtle steam animation on the two warm dishes.
    if (!reducedMotion) {
      cards.forEach((card, index) => {
        const steamPaths = card.element.querySelectorAll("svg.steam path");

        steamPaths.forEach((path, pathIndex) => {
          gsap
            .timeline({
              repeat: -1,
              delay: pathIndex * 0.7 + index * 0.4,
            })
            .fromTo(
              path,
              { y: 6, opacity: 0 },
              {
                y: -4,
                opacity: 0.8,
                duration: 1.1,
                ease: "sine.out",
              },
            )
            .to(path, {
              y: -12,
              opacity: 0,
              duration: 1.1,
              ease: "sine.in",
            });
        });
      });
    }

    return () => {
      cleanups.forEach((cleanup) => cleanup());
      gsap.killTweensOf(container.querySelectorAll("*"));
    };
  }, []);

  return (
    <main
      className={styles.stage}
      ref={containerRef}
    >
      <section
        className={styles.menu}
        aria-label='Tonight’s menu'
      >
        <header className={styles.menuHead}>
          <div className={styles.brand}>
            <svg
              className={styles.brandMark}
              viewBox='0 0 24 24'
              aria-hidden='true'
            >
              <path d='M12 3.4c3.6 2.6 5.3 5.6 5.3 9.1A5.3 5.3 0 0 1 12 17.8a5.3 5.3 0 0 1-5.3-5.3c0-3.5 1.7-6.5 5.3-9.1Z' />
              <path d='M12 9.2v11.4' />
              <path d='M12 13.2l2.4-2' />
            </svg>
            <span className={styles.brandName}>Ortolan</span>
          </div>

          <p className={styles.menuTag}>
            <span>Tonight’s menu</span>
            <span
              className={styles.menuSep}
              aria-hidden='true'
            />
            <span>Autumn</span>
          </p>
        </header>

        <div className={styles.dishes}>
          {dishes.map((dish, index) => (
            <DishCard
              dish={dish}
              index={index}
              key={dish.name}
            />
          ))}
        </div>

        <p className={styles.menuHint}>Hover a dish to see what’s in it</p>
      </section>
    </main>
  );
}
