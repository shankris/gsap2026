/* src/demos/checkbox-01/Demo.jsx */
"use client";

import { useState } from "react";
import styles from "./Demo.module.css";

function Checkbox({ checked, defaultChecked, onCheckedChange, disabled = false, animation = "draw", id, name }) {
  return (
    <span className={styles.checkbox}>
      <input
        id={id}
        name={name}
        type='checkbox'
        className={styles.input}
        checked={checked}
        defaultChecked={defaultChecked}
        disabled={disabled}
        onChange={(event) => onCheckedChange?.(event.target.checked)}
      />

      <span
        className={styles.indicator}
        data-animation={animation}
        aria-hidden='true'
      >
        <svg
          viewBox='0 0 16 16'
          fill='none'
        >
          <path
            d='M3.5 8.2L6.5 11.2L12.5 4.8'
            stroke='currentColor'
            strokeWidth='2'
            strokeLinecap='round'
            strokeLinejoin='round'
          />
        </svg>
      </span>
    </span>
  );
}

export default function CheckboxDemo({ checked: checkedProp = true, checkAnimation = "draw" }) {
  const [checked, setChecked] = useState(checkedProp);

  return (
    <div className={styles.stage}>
      <div className={styles.fieldGroup}>
        {/* Basic checkbox */}
        <div className={styles.field}>
          <Checkbox
            id='terms-checkbox'
            name='terms-checkbox'
            defaultChecked={false}
            animation={checkAnimation}
          />
          <label htmlFor='terms-checkbox'>Accept terms and conditions</label>
        </div>

        {/* Controlled checkbox */}
        <div className={styles.field}>
          <Checkbox
            id='terms-checkbox-2'
            name='terms-checkbox-2'
            checked={checked === true}
            onCheckedChange={setChecked}
            animation={checkAnimation}
          />

          <div className={styles.fieldContent}>
            <label htmlFor='terms-checkbox-2'>Accept terms and conditions</label>
            <p>By clicking this checkbox, you agree to the terms.</p>
          </div>
        </div>

        {/* Disabled checkbox */}
        <div className={`${styles.field} ${styles.disabled}`}>
          <Checkbox
            id='toggle-checkbox'
            name='toggle-checkbox'
            disabled
            animation={checkAnimation}
          />
          <label htmlFor='toggle-checkbox'>Enable notifications</label>
        </div>

        {/* Checkbox with full clickable label */}
        <label className={styles.fullLabel}>
          <div className={styles.field}>
            <Checkbox
              name='toggle-checkbox-2'
              defaultChecked={false}
              animation={checkAnimation}
            />

            <div className={styles.fieldContent}>
              <strong>Enable notifications</strong>
              <p>You can enable or disable notifications at any time.</p>
            </div>
          </div>
        </label>
      </div>
    </div>
  );
}
