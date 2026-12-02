/* src/demos/collapsible-02/Demo.jsx */
"use client";

import { useId, useState } from "react";
import { Bell, Shield, Plus, Minus } from "lucide-react";
import styles from "./Demo.module.css";

function Toggle({ label, defaultChecked = false }) {
  const [checked, setChecked] = useState(defaultChecked);
  const id = useId();

  return (
    <label
      className={styles.settingRow}
      htmlFor={id}
    >
      <span>{label}</span>

      <span className={styles.switch}>
        <input
          id={id}
          type='checkbox'
          checked={checked}
          onChange={(event) => setChecked(event.target.checked)}
        />
        <span className={styles.switchTrack}>
          <span className={styles.switchThumb} />
        </span>
      </span>
    </label>
  );
}

function CollapsibleCard({ icon: Icon, title, note, defaultOpen = false, children }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const contentId = useId();

  return (
    <section className={`${styles.card} ${isOpen ? styles.open : ""}`}>
      <button
        type='button'
        className={styles.trigger}
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={() => setIsOpen((current) => !current)}
      >
        <span className={styles.headerContent}>
          <span className={styles.iconWrap}>
            <Icon
              size={20}
              strokeWidth={1.8}
            />
          </span>

          <span className={styles.headerText}>
            <span className={styles.heading}>{title}</span>
            <span className={styles.note}>{note}</span>
          </span>
        </span>

        <span
          className={styles.indicator}
          aria-hidden='true'
        >
          {isOpen ? (
            <Minus
              size={19}
              strokeWidth={1.8}
            />
          ) : (
            <Plus
              size={19}
              strokeWidth={1.8}
            />
          )}
        </span>
      </button>

      <div
        id={contentId}
        className={styles.contentGrid}
        aria-hidden={!isOpen}
        inert={!isOpen}
      >
        <div className={styles.contentInner}>
          <div className={styles.content}>{children}</div>
        </div>
      </div>
    </section>
  );
}

export default function Collapsible02() {
  return (
    <div className={styles.wrapper}>
      <CollapsibleCard
        icon={Bell}
        title='Push notifications'
        note='Manage your alert preferences'
        defaultOpen
      >
        <Toggle
          label='Email alerts'
          defaultChecked
        />
        <Toggle label='SMS alerts' />
      </CollapsibleCard>

      <CollapsibleCard
        icon={Shield}
        title='Security & API'
        note='Tokens and authentication'
      >
        <label
          className={styles.inputLabel}
          htmlFor='production-key'
        >
          Production key
        </label>

        <input
          id='production-key'
          className={styles.apiInput}
          type='password'
          value='sk_live_123456789'
          readOnly
          aria-label='Production key'
        />
      </CollapsibleCard>
    </div>
  );
}
