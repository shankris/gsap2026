// src/demos/mis-07-minimap/Demo.jsx

"use client";

import styles from "./Demo.module.css";

const sections = ["Opening", "Where time went", "Better cache keys", "Split tests", "Remote builds", "What we'd skip"];

export default function Demo() {
  return (
    <main className={styles.stage}>
      <div className={styles.reader}>
        <div className={styles.now}>
          <span>Reading</span>
          <strong>Opening</strong>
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
          <div className={styles.mapFrame}>
            <div className={styles.miniature}>
              {Array.from({ length: 6 }, (_, i) => (
                <span
                  className={styles.miniSection}
                  key={i}
                />
              ))}
            </div>
            <div className={styles.lens} />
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
                  <button type='button'>{section}</button>
                </li>
              ))}
            </ol>
          </nav>
        </aside>
      </div>
    </main>
  );
}
