"use client";

// src/demos/textbox-01/Demo.jsx

import { useState } from "react";
import FloatingLabelInput from "./components/FloatingLabelInput";
import styles from "./Demo.module.css";

export default function Demo() {
  const [email, setEmail] = useState("");
  const [reference, setReference] = useState("");
  const [touched, setTouched] = useState(false);

  const invalid = touched && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  return (
    <div className={styles.demo}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h3>Billing contact</h3>
          <p>Where should we send your billing information?</p>
        </div>

        <div className={styles.fields}>
          <FloatingLabelInput
            label='Work email'
            type='email'
            autoComplete='email'
            required
            value={email}
            onChange={setEmail}
            onBlur={() => setTouched(true)}
            invalid={invalid}
            hint={invalid ? "Needs to look like name@company.com" : "Receipts are sent here."}
          />

          <FloatingLabelInput
            label='Invoice reference'
            value={reference}
            onChange={setReference}
            maxLength={16}
            hint='Printed on the statement header.'
          />
        </div>

        <div className={styles.footer}>
          <span>Example form field</span>
          <span>Required fields are marked *</span>
        </div>
      </div>
    </div>
  );
}
