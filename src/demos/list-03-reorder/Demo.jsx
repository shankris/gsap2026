"use client";

// src/demos/list-03-reorder/Demo.jsx

import { useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { ReorderList } from "./components/ReorderList";
import initialSteps from "./data/steps";
import styles from "./Demo.module.css";

export default function Demo() {
  const [steps, setSteps] = useState(initialSteps);
  const [saved, setSaved] = useState(true);

  function handleReorder(next) {
    setSteps(next);
    setSaved(false);
  }

  function handleCommit() {
    setSaved(true);
  }

  function handleReset() {
    setSteps(initialSteps);
    setSaved(true);
  }

  return (
    <section className={styles.demo}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Pipeline Steps</h2>
          <p className={styles.description}>Drag the steps to change their order.</p>
        </div>

        <button
          type='button'
          className={styles.resetButton}
          onClick={handleReset}
          disabled={steps.every((step, index) => step.id === initialSteps[index]?.id)}
        >
          <RotateCcw
            size={14}
            strokeWidth={1.8}
          />
          <span>Reset</span>
        </button>
      </div>

      <ReorderList
        items={steps}
        getId={(step) => step.id}
        getLabel={(step) => step.name}
        onReorder={handleReorder}
        onCommit={handleCommit}
        label='Pipeline steps'
      >
        {(step) => {
          const index = steps.findIndex((item) => item.id === step.id);

          return (
            <div className={styles.step}>
              <span className={styles.stepNumber}>{String(index + 1).padStart(2, "0")}</span>

              <div className={styles.stepInfo}>
                <span className={styles.stepName}>{step.name}</span>
                <span className={styles.stepDescription}>{step.description}</span>
              </div>
            </div>
          );
        }}
      </ReorderList>

      <div className={styles.footer}>
        <span className={styles.hint}>
          <span className={styles.hintDot} />
          Drag rows to reorder
        </span>

        <span className={`${styles.saveStatus} ${saved ? styles.saved : styles.unsaved}`}>
          {saved ? (
            <>
              <Check
                size={13}
                strokeWidth={2}
              />
              Order saved
            </>
          ) : (
            "Unsaved changes"
          )}
        </span>
      </div>
    </section>
  );
}
