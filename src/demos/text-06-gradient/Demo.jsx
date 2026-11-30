/* src/demos/text-06-gradient/Demo.jsx */
"use client";

import { useState } from "react";
import styles from "./Demo.module.css";

export default function Text06Gradient() {
  const [neon, setNeon] = useState(false);

  return (
    <div className={styles.stage}>
      <div className={`${styles.gradientText} ${neon ? styles.neon : ""}`}>Gradient Text</div>

      <button
        type='button'
        className={`${styles.toggle} ${neon ? styles.active : ""}`}
        onClick={() => setNeon((current) => !current)}
      >
        {neon ? "Neon On" : "Neon Off"}
      </button>
    </div>
  );
}
