"use client";

// src/demos/pagination-02/Demo.jsx

import { useState } from "react";
import { FileText, Image, FileArchive, FileCode } from "lucide-react";
import Pagination from "./components/Pagination";
import styles from "./Demo.module.css";

const templates = [
  {
    title: "Brand guidelines and identity",
    type: "PDF document",
    size: "2.4 MB",
    Icon: FileText,
  },
  {
    title: "Homepage visual exploration",
    type: "Design file",
    size: "8.1 MB",
    Icon: Image,
  },
  {
    title: "Product photography collection",
    type: "ZIP archive",
    size: "14.6 MB",
    Icon: FileArchive,
  },
  {
    title: "Component library",
    type: "Source code",
    size: "1.8 MB",
    Icon: FileCode,
  },
  {
    title: "Project brief and requirements",
    type: "PDF document",
    size: "840 KB",
    Icon: FileText,
  },
  {
    title: "Dashboard design concepts",
    type: "Design file",
    size: "5.2 MB",
    Icon: Image,
  },
];

const results = Array.from({ length: 120 }, (_, index) => ({
  id: index + 1,
  ...templates[index % templates.length],
}));

const PAGE_SIZE = 5;
const TOTAL_PAGES = Math.ceil(results.length / PAGE_SIZE);

export default function Demo() {
  const [page, setPage] = useState(4);

  const start = (page - 1) * PAGE_SIZE;
  const visibleResults = results.slice(start, start + PAGE_SIZE);

  const firstResult = start + 1;
  const lastResult = Math.min(start + PAGE_SIZE, results.length);

  return (
    <div className={styles.demo}>
      <section className={styles.panel}>
        <div className={styles.header}>
          <div>
            <p className={styles.eyebrow}>YOUR WORKSPACE</p>
            <h2 className={styles.title}>Design resources</h2>
            <p className={styles.description}>Browse files and resources from your workspace.</p>
          </div>

          <span className={styles.resultCount}>{results.length} results</span>
        </div>

        <div className={styles.list}>
          {visibleResults.map((item) => {
            const Icon = item.Icon;

            return (
              <div
                key={item.id}
                className={styles.result}
              >
                <div className={styles.fileIcon}>
                  <Icon
                    size={18}
                    strokeWidth={1.7}
                  />
                </div>

                <div className={styles.fileDetails}>
                  <span className={styles.fileName}>{item.title}</span>
                  <span className={styles.fileType}>{item.type}</span>
                </div>

                <span className={styles.fileSize}>{item.size}</span>
              </div>
            );
          })}
        </div>

        <div className={styles.footer}>
          <span className={styles.showing}>
            Showing{" "}
            <strong>
              {firstResult}–{lastResult}
            </strong>{" "}
            of <strong>{results.length}</strong>
          </span>

          <Pagination
            count={TOTAL_PAGES}
            page={page}
            siblings={1}
            boundaries={1}
            label='Design resources pages'
            onPageChange={setPage}
          />
        </div>
      </section>
    </div>
  );
}
