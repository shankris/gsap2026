/* src/app/page.js */

import components from "@/data/components.json";
import styles from "./page.module.css";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Screenshot from "@/components/Screenshot";
import CardMetadata from "@/components/CardMetadata";
import LastViewedTracker from "@/components/LastViewedTracker";

/* --------------------------------------------------
Date Formatting
-------------------------------------------------- */

function formatDate(dateString) {
  if (!dateString) return "—";

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${dateString}T00:00:00`));
}

/* --------------------------------------------------
Component Statistics
-------------------------------------------------- */

// Total number of components
const totalComponents = components.length;

// Components added in the last 10 calendar days
function getNewComponents() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const cutoff = new Date(today);
  cutoff.setDate(today.getDate() - 9);

  return components.filter((component) => {
    if (!component.date) return false;

    const addedDate = new Date(`${component.date}T00:00:00`);

    return !Number.isNaN(addedDate.getTime()) && addedDate >= cutoff && addedDate <= today;
  }).length;
}

const newComponents = getNewComponents();

/* --------------------------------------------------
Main Page
-------------------------------------------------- */

export default function HomePage() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Next JS - React</p>
          <h1 className={styles.pageTitle}>UI Toolbox</h1>
          <p className={styles.subtitle}>A collection of reusable interactive components.</p>
        </div>

        {/* Component Statistics */}
        <div className={styles.componentStats}>
          <span className={styles.statsLabel}>Components</span>
          <span className={styles.statsCount}>{totalComponents}</span>
          {newComponents > 0 && <span className={styles.statsNew}>{newComponents} New</span>}
        </div>
      </header>

      <section className={styles.library}>
        {components.length === 0 ? (
          <div className={styles.emptyState}>
            <h3>No components yet</h3>
            <p>Add a component to src/data/components.json.</p>
          </div>
        ) : (
          <div className={styles.cardGrid}>
            {components.map((component) => (
              <article
                className={styles.componentCard}
                key={component.id}
              >
                {component.status === "ready" ? (
                  <Link
                    href={`/${component.slug}`}
                    className={styles.screenshotLink}
                    aria-label={`Preview ${component.name}`}
                    title={`Preview ${component.name}`}
                  >
                    <Screenshot
                      slug={component.slug}
                      name={component.name}
                    />
                  </Link>
                ) : (
                  <Screenshot
                    slug={component.slug}
                    name={component.name}
                  />
                )}

                <div className={styles.cardContent}>
                  <div className={styles.cardHeader}>
                    <div>
                      <span className={styles.category}>{component.category}</span>
                      <h3>{component.name}</h3>
                    </div>

                    {component.status === "ready" && (
                      <Link
                        href={`/${component.slug}`}
                        className={styles.componentLink}
                        aria-label={`Preview ${component.name}`}
                        title={`Preview ${component.name}`}
                      >
                        <ArrowUpRight
                          size={20}
                          strokeWidth={1.8}
                        />
                      </Link>
                    )}
                  </div>

                  <p className={styles.description}>{component.description}</p>

                  <CardMetadata
                    slug={component.slug}
                    rating={component.star}
                  />
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
