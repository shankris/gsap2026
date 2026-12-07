"use client";

// src/demos/mis-07-minimap/Demo.jsx

import { useEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./Demo.module.css";

const sections = ["Opening", "Where time went", "Better cache keys", "Split tests", "Remote builds", "What we'd skip"];

export default function Demo() {
  const readerRef = useRef(null);

  useEffect(() => {
    const reader = readerRef.current;
    if (!reader) return;

    const article = reader.querySelector("article");
    const frame = reader.querySelector("[data-map]");
    const canvas = reader.querySelector("canvas");
    const lens = reader.querySelector("[data-lens]");
    const links = [...reader.querySelectorAll("[data-section-link]")];
    const peek = reader.querySelector("[data-peek]");
    const peekCanvas = reader.querySelector("[data-peek-canvas]");
    const zone = reader.querySelector("[data-zone]");
    const beam = reader.querySelector("[data-beam]");
    const now = reader.querySelector("[data-now]");
    const ctx = canvas.getContext("2d");
    const pctx = peekCanvas.getContext("2d");
    const heads = [...article.querySelectorAll("h1, h2")];
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
    const css = (name) => getComputedStyle(reader).getPropertyValue(name).trim();
    let paddingLeft = 0;
    let words = [];
    let blocks = [];
    let sectionsData = [];
    let scale = 0.15;
    let width = 0;
    let height = 0;
    let viewHeight = 0;
    let maxScroll = 0;
    let current = 0;
    let lensY = 0;
    let drag = false;
    let pointerId = null;
    let lastY = 0;
    let velocity = 0;
    let lastTime = 0;
    let peekOn = false;
    let peekY = 0;
    let raf = 0;
    let resizeObserver;

    const dpr = Math.min(2, window.devicePixelRatio || 1);

    function roundedRect(g, x, y, w, h, r) {
      g.beginPath();
      g.roundRect(x, y, w, h, r);
      g.fill();
    }

    function measure() {
      let paddingLeft = 0;
      const box = article.getBoundingClientRect();
      const ox = box.left + article.clientLeft;
      const oy = box.top + article.clientTop - article.scrollTop;
      const cs = getComputedStyle(article);
      paddingLeft = parseFloat(cs.paddingLeft);
      width = article.clientWidth - paddingLeft - parseFloat(cs.paddingRight);
      height = article.scrollHeight;
      viewHeight = article.clientHeight;
      paddingLeft = article.clientLeft + parseFloat(getComputedStyle(article).paddingLeft);
      maxScroll = Math.max(0, height - viewHeight);

      blocks = [...article.querySelectorAll("pre, blockquote")].map((el) => {
        const r = el.getBoundingClientRect();
        return {
          x: r.left - ox,
          y: r.top - oy,
          w: r.width,
          h: r.height,
          kind: el.tagName === "PRE" ? "code" : "quote",
        };
      });

      const tops = heads.map((h) => h.getBoundingClientRect().top - oy);
      const sectionAt = (y) => {
        let index = 0;
        tops.forEach((top, i) => {
          if (y >= top - 2) index = i;
        });
        return index;
      };

      words = [];
      const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      const stylesByElement = new Map();

      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const el = node.parentElement;
        if (!stylesByElement.has(el)) {
          const style = getComputedStyle(el);
          const size = parseFloat(style.fontSize);
          let kind = "p";
          if (el.closest("h1")) kind = "h1";
          else if (el.closest("h2")) kind = "h2";
          else if (el.closest("pre")) kind = "code";
          else if (el.closest("blockquote")) kind = "quote";
          else if (el.closest(".by")) kind = "by";

          stylesByElement.set(el, {
            size,
            kind,
            font: `${style.fontStyle} ${style.fontWeight} ${size}px ${style.fontFamily}`,
          });
        }

        const style = stylesByElement.get(el);
        const regex = /\S+/g;
        let match;

        while ((match = regex.exec(node.data))) {
          range.setStart(node, match.index);
          range.setEnd(node, match.index + match[0].length);

          [...range.getClientRects()].forEach((r, i) => {
            if (r.width < 0.5) return;
            const y = r.top - oy;
            words.push({
              x: r.left - ox,
              y,
              w: r.width,
              h: r.height,
              text: i ? "" : match[0],
              ...style,
              section: sectionAt(y),
            });
          });
        }
      }

      sectionsData = heads.map((head, i) => ({
        y0: i === 0 ? 0 : tops[i],
        y1: i + 1 < heads.length ? tops[i + 1] : height,
      }));

      const narrow = matchMedia("(max-width: 720px)").matches;
      const maxWidth = narrow ? 28 : 118;
      const room = frame.clientHeight;
      scale = Math.min(maxWidth / width, room / height);

      const mapWidth = Math.round(width * scale);
      const mapHeight = Math.round(height * scale);
      canvas.width = mapWidth * dpr;
      canvas.height = mapHeight * dpr;
      canvas.style.width = `${mapWidth}px`;
      canvas.style.height = `${mapHeight}px`;
      lens.style.height = `${Math.max(14, viewHeight * scale)}px`;

      reader.style.setProperty("--map-width", `${mapWidth}px`);
      paint();
      updateLens();
    }

    function paint() {
      const mapWidth = canvas.width;
      const mapHeight = canvas.height;
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, -paddingLeft * dpr * scale, 0);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, -paddingLeft * dpr * scale, 0);
      blocks.forEach((block) => {
        ctx.fillStyle = block.kind === "code" ? css("--code") : "#b3aa9c";
        if (block.kind === "code") {
          roundedRect(ctx, block.x, block.y, block.w, block.h, 10);
        } else {
          ctx.fillRect(block.x, block.y, 2, block.h);
        }
      });

      words.forEach((word) => {
        const heading = word.kind === "h1" || word.kind === "h2";
        const barHeight = Math.max(1 / scale, word.size * (heading ? 0.62 : 0.48));
        const y = word.y + word.h / 2 - barHeight / 2;
        ctx.fillStyle = heading ? css("--heading") : word.kind === "by" ? "#ddd8cf" : word.kind === "quote" ? "#b3aa9c" : word.kind === "code" ? "#bdb4a6" : css("--word");

        roundedRect(ctx, word.x + word.size * 0.04, y, Math.max(1 / scale, word.w - word.size * 0.08), barHeight, barHeight / 2);
      });

      sectionsData.forEach((section, i) => {
        if (i !== current) return;
        ctx.fillStyle = "rgba(217,84,42,.07)";
        ctx.fillRect(0, section.y0, width, section.y1 - section.y0);
        words
          .filter((word) => word.section === i)
          .forEach((word) => {
            const heading = word.kind === "h1" || word.kind === "h2";
            ctx.fillStyle = heading ? css("--accent") : "rgba(217,84,42,.48)";
            const h = Math.max(1 / scale, word.size * (heading ? 0.62 : 0.48));
            roundedRect(ctx, word.x, word.y + word.h / 2 - h / 2, Math.max(1 / scale, word.w), h, h / 2);
          });
      });

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
    }

    function updateLens() {
      const target = article.scrollTop * scale;
      gsap.to(lens, {
        y: target,
        duration: reduced ? 0 : 0.32,
        ease: "power2.out",
        overwrite: true,
      });
      lens.setAttribute("aria-valuenow", String(Math.round(maxScroll ? (article.scrollTop / maxScroll) * 100 : 0)));
    }

    function setCurrent(index) {
      index = clamp(index, 0, heads.length - 1);
      if (index === current) return;
      current = index;

      links.forEach((link, i) => {
        if (i === index) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });

      gsap.to(now, {
        opacity: 0,
        y: -5,
        duration: reduced ? 0 : 0.12,
        onComplete: () => {
          now.textContent = sections[index];
          gsap.to(now, { opacity: 1, y: 0, duration: reduced ? 0 : 0.2 });
        },
      });

      paint();
    }

    function glideTo(index) {
      const target = index === 0 ? 0 : heads[index].offsetTop - 22;
      gsap.to(article, {
        scrollTop: clamp(target, 0, maxScroll),
        duration: reduced ? 0 : 0.65,
        ease: "power3.inOut",
        onUpdate: updateLens,
      });
    }

    function findSection() {
      const line = article.getBoundingClientRect().top + article.clientHeight * 0.38;
      let index = 0;
      heads.forEach((head, i) => {
        if (head.getBoundingClientRect().top <= line) index = i;
      });
      if (article.scrollTop >= maxScroll - 2) index = heads.length - 1;
      setCurrent(index);
    }

    function drawPeek(y) {
      const boxWidth = 220;
      const boxHeight = 150;
      const zoom = boxWidth / (width + 36);
      const top = clamp(y - boxHeight / zoom / 2, 0, height - boxHeight / zoom);

      peekCanvas.width = boxWidth * dpr;
      peekCanvas.height = boxHeight * dpr;
      peekCanvas.style.width = `${boxWidth}px`;
      peekCanvas.style.height = `${boxHeight}px`;

      pctx.setTransform(dpr * zoom, 0, 0, dpr * zoom, -18 * dpr * zoom, -top * dpr * zoom);
      pctx.fillStyle = css("--paper");
      pctx.fillRect(0, top, width + 36, boxHeight / zoom);

      blocks.forEach((block) => {
        if (block.y > top + boxHeight / zoom || block.y + block.h < top) return;
        pctx.fillStyle = block.kind === "code" ? css("--code") : css("--accent");
        if (block.kind === "code") roundedRect(pctx, block.x, block.y, block.w, block.h, 10);
        else pctx.fillRect(block.x, block.y, 2, block.h);
      });

      words.forEach((word) => {
        if (!word.text || word.y < top || word.y > top + boxHeight / zoom) return;
        pctx.font = word.font;
        pctx.fillStyle = word.section === current && (word.kind === "h1" || word.kind === "h2") ? css("--accent") : "#4a443b";
        pctx.textBaseline = "middle";
        pctx.fillText(word.text, word.x, word.y + word.h / 2);
      });

      pctx.setTransform(1, 0, 0, 1, 0, 0);
      peek.style.top = `${clamp(y * scale - 75, 12, frame.clientHeight - 162)}px`;
      zone.style.top = `${top * scale}px`;
      zone.style.height = `${(boxHeight / zoom) * scale}px`;
      beam.setAttribute("d", `M${frame.offsetLeft + 100} ${top * scale} L${frame.offsetLeft + 100} ${(top + boxHeight / zoom) * scale}`);
    }

    function showPeek(e) {
      if (matchMedia("(max-width: 720px)").matches) return;
      peekOn = true;
      peek.classList.add(styles.peekVisible);
      movePeek(e);
    }

    function movePeek(e) {
      if (!peekOn) return;
      const y = clamp((e.clientY - frame.getBoundingClientRect().top) / scale, 0, height);
      drawPeek(y);
    }

    function hidePeek() {
      peekOn = false;
      peek.classList.remove(styles.peekVisible);
    }

    function onPointerDown(e) {
      if (e.button !== 0 || !e.isPrimary) return;
      e.preventDefault();
      drag = true;
      pointerId = e.pointerId;
      frame.setPointerCapture(pointerId);
      lastY = e.clientY;
      lastTime = performance.now();
      velocity = 0;
      lens.classList.add(styles.lensHeld);
      moveLens(e);
    }

    function moveLens(e) {
      const y = clamp((e.clientY - frame.getBoundingClientRect().top - lens.offsetHeight / 2) / scale, 0, maxScroll);
      article.scrollTop = y;
      updateLens();
    }

    function onPointerMove(e) {
      if (drag && e.pointerId === pointerId) {
        const time = performance.now();
        const delta = time - lastTime;
        if (delta > 0) velocity = (((e.clientY - lastY) / scale) * 1000) / delta;
        lastY = e.clientY;
        lastTime = time;
        moveLens(e);
      }
      if (e.pointerType === "mouse") {
        showPeek(e);
      }
    }

    function onPointerUp(e) {
      if (!drag || e.pointerId !== pointerId) return;
      drag = false;
      pointerId = null;
      lens.classList.remove(styles.lensHeld);
      if (!reduced && Math.abs(velocity) > 100) {
        gsap.to(article, {
          scrollTop: clamp(article.scrollTop + velocity * 0.16, 0, maxScroll),
          duration: 0.5,
          ease: "power2.out",
          onUpdate: updateLens,
        });
      }
    }

    function onKeyDown(e) {
      const steps = {
        ArrowDown: 90,
        ArrowUp: -90,
        PageDown: viewHeight * 0.9,
        PageUp: -viewHeight * 0.9,
      };
      let target;
      if (e.key in steps) target = article.scrollTop + steps[e.key];
      else if (e.key === "Home") target = 0;
      else if (e.key === "End") target = maxScroll;
      else return;

      e.preventDefault();
      gsap.to(article, {
        scrollTop: clamp(target, 0, maxScroll),
        duration: reduced ? 0 : 0.4,
        ease: "power2.out",
        onUpdate: updateLens,
      });
    }

    const onScroll = () => {
      updateLens();
      findSection();
    };

    links.forEach((link, i) => {
      link.addEventListener("click", () => glideTo(i));
    });

    article.addEventListener("scroll", onScroll, { passive: true });
    frame.addEventListener("pointerdown", onPointerDown);
    frame.addEventListener("pointermove", onPointerMove);
    frame.addEventListener("pointerup", onPointerUp);
    frame.addEventListener("pointercancel", onPointerUp);
    frame.addEventListener("pointerleave", hidePeek);
    lens.addEventListener("keydown", onKeyDown);

    const observer = new IntersectionObserver(findSection, {
      root: article,
      rootMargin: "0px 0px -62% 0px",
    });
    heads.forEach((head) => observer.observe(head));

    resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(reader);
    measure();
    findSection();

    document.fonts?.ready.then(measure);

    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
      article.removeEventListener("scroll", onScroll);
      frame.removeEventListener("pointerdown", onPointerDown);
      frame.removeEventListener("pointermove", onPointerMove);
      frame.removeEventListener("pointerup", onPointerUp);
      frame.removeEventListener("pointercancel", onPointerUp);
      frame.removeEventListener("pointerleave", hidePeek);
      lens.removeEventListener("keydown", onKeyDown);
      links.forEach((link) => link.replaceWith(link.cloneNode(true)));
      gsap.killTweensOf([article, lens, now]);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <main className={styles.stage}>
      <div
        className={styles.reader}
        ref={readerRef}
      >
        <div className={styles.now}>
          <span>Reading</span>
          <strong data-now>Opening</strong>
        </div>

        <article
          className={styles.article}
          tabIndex='0'
          aria-label='Article'
        >
          <h1>How we cut our build from forty minutes to nine</h1>
          <p className={styles.by}>Field notes from the platform team · 6 min read</p>
          <p>For two years nobody touched the build. It worked, it was slow, and every engineer had quietly arranged their day around it: start a build, make coffee, answer messages, come back, start again.</p>
          <p>This spring we finally measured it. What follows is what we found, what we changed, and the one change we would skip if we did it again.</p>

          <h2>Where the time went</h2>
          <p>We expected the compiler to be the villain. It was not. Compiling the whole monorepo took eleven minutes on a cold machine; the other twenty-nine were spent downloading, unpacking and testing things that had not changed since the previous run.</p>
          <p>A single trace of one build, laid out on a timeline, made the case better than any meeting could. Long grey bars of waiting, short coloured bars of work.</p>
          <p>Three things accounted for almost all of it: a dependency download that ignored its own cache, a test suite that ran every test on every change, and a packaging step that rebuilt images nobody had asked for.</p>
          <blockquote>The fastest build step is the one you can prove you do not need to run.</blockquote>

          <h2>Caching the right things</h2>
          <p>Our first cache stored the output of every step under a key made of its inputs. It helped less than we hoped, because the keys included timestamps, absolute paths and the version of a tool that changed every night.</p>
          <p>Once the keys described only what a step actually reads, the hit rate went from a third to nine in ten.</p>
          <pre>
            <code>{`key = hash(sources, lockfile, toolchain)
if cache.has(key):
    restore(key)
else:
    run_step()
    cache.put(key, outputs)`}</code>
          </pre>
          <p>We also stopped caching things that were cheaper to rebuild than to download. Small steps with large outputs were slower from the cache than from scratch, and they crowded out the entries that mattered.</p>
          <p>The lesson is boring and true: a cache is only as good as the honesty of its key.</p>

          <h2>Splitting the tests</h2>
          <p>The test suite ran on one machine, in one long line. We split it by measured duration, not by folder, so that eight machines finish within seconds of each other.</p>
          <ul>
            <li>Slow tests are spread first, fast ones fill the gaps.</li>
            <li>Each shard reports how long it took, and the next split learns from it.</li>
            <li>A flaky test is quarantined automatically after two failures.</li>
          </ul>
          <p>Nine minutes of tests became seventy seconds, and the quarantine list became the most honest document in the company.</p>

          <h2>Remote execution</h2>
          <p>The last big step was to stop building on laptops at all. Actions run on a shared pool of machines close to the cache, and a laptop only sends what changed.</p>
          <p>The first week was rough. Tests that quietly depended on a file in someone’s home folder failed one after another, and each failure was a small archaeology project.</p>
          <p>This is the part that took longest and saved least. It is worth it for a large team; for us, the cache and the split tests had already done most of the work.</p>

          <h2>What we would skip</h2>
          <p>If we started again we would measure first, fix the cache keys second and split the tests third, and only then ask whether remote execution is still needed.</p>
          <p>The build now takes nine minutes on a bad day. Nobody makes coffee during it any more, which, we are told, is its own kind of loss.</p>
        </article>

        <aside className={styles.map}>
          <div
            className={styles.mapFrame}
            data-map
          >
            <canvas
              className={styles.canvas}
              aria-hidden='true'
            />
            <div
              className={styles.lens}
              data-lens
              tabIndex='0'
              role='scrollbar'
              aria-label='Visible part of the article'
              aria-orientation='vertical'
              aria-valuemin='0'
              aria-valuemax='100'
              aria-valuenow='0'
            />
            <div
              className={styles.zone}
              data-zone
            />
          </div>

          <nav
            className={styles.nav}
            aria-label='Sections'
          >
            <ol>
              {sections.map((section, i) => (
                <li
                  className={styles[`label${i}`]}
                  key={section}
                >
                  <button
                    type='button'
                    data-section-link
                  >
                    {section}
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        <svg
          className={styles.beam}
          aria-hidden='true'
        >
          <path data-beam />
        </svg>
        <div
          className={styles.peek}
          data-peek
        >
          <strong>{/* updated by the preview */}Article preview</strong>
          <canvas data-peek-canvas />
        </div>
      </div>
    </main>
  );
}
