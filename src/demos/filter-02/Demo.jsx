"use client";

// src/demos/filter-02/Demo.jsx

import { FileText, Film, Image as ImageIcon } from "lucide-react";

import FilterGrid from "./components/FilterGrid";
import assets from "./data/assets";
import styles from "./Demo.module.css";

const FILTERS = [
  {
    id: "all",
    label: "All",
    match: () => true,
  },
  {
    id: "image",
    label: "Images",
    match: (asset) => asset.kind === "image",
  },
  {
    id: "clip",
    label: "Clips",
    match: (asset) => asset.kind === "clip",
  },
  {
    id: "doc",
    label: "Docs",
    match: (asset) => asset.kind === "doc",
  },
];

function AssetIcon({ kind }) {
  if (kind === "image") {
    return (
      <ImageIcon
        size={19}
        strokeWidth={1.7}
      />
    );
  }

  if (kind === "clip") {
    return (
      <Film
        size={19}
        strokeWidth={1.7}
      />
    );
  }

  return (
    <FileText
      size={19}
      strokeWidth={1.7}
    />
  );
}

function AssetCard({ asset }) {
  return (
    <div className={styles.assetCard}>
      <div className={styles.assetIcon}>
        <AssetIcon kind={asset.kind} />
      </div>

      <div className={styles.assetInfo}>
        <p
          className={styles.assetName}
          title={asset.name}
        >
          {asset.name}
        </p>

        <p className={styles.assetSize}>{asset.size}</p>
      </div>
    </div>
  );
}

export default function Demo() {
  return (
    <section className={styles.demo}>
      <header className={styles.header}>
        <div>
          <h2 className={styles.title}>Asset Library</h2>
          <p className={styles.description}>Browse and filter your project files.</p>
        </div>

        <span className={styles.assetTotal}>{assets.length} assets</span>
      </header>

      <div className={styles.library}>
        <FilterGrid
          label='Asset type'
          items={assets}
          filters={FILTERS}
          defaultValue='all'
          getKey={(asset) => asset.id}
          columns={3}
          rowHeight={72}
          maxRows={3}
          gap={8}
          renderItem={(asset) => <AssetCard asset={asset} />}
        />
      </div>
    </section>
  );
}
