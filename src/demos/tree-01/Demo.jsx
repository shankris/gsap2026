// src/demos/tree-01/Demo.jsx

"use client";

import { useState } from "react";
import { FileCode2, Folder, GitBranch, MoreHorizontal } from "lucide-react";
import TreeView from "./components/TreeView";
import FILES from "./data/files";
import styles from "./Demo.module.css";

function findNode(nodes, id, parentPath = []) {
  for (const node of nodes) {
    const currentPath = [...parentPath, node.label];

    if (node.id === id) {
      return { node, path: currentPath };
    }

    if (node.children?.length) {
      const result = findNode(node.children, id, currentPath);

      if (result) {
        return result;
      }
    }
  }

  return null;
}

export default function Demo() {
  const [selected, setSelected] = useState("page");

  const result = findNode(FILES, selected);
  const selectedNode = result?.node;
  const isFolder = Boolean(selectedNode?.children?.length);

  return (
    <section className={styles.demo}>
      <div className={styles.window}>
        <header className={styles.header}>
          <div className={styles.headerTitle}>
            <Folder
              size={15}
              strokeWidth={1.8}
            />
            <span>Project Explorer</span>
          </div>

          <div className={styles.headerActions}>
            <span className={styles.branch}>
              <GitBranch size={12} />
              main
            </span>
            <MoreHorizontal size={17} />
          </div>
        </header>

        <div className={styles.content}>
          <aside className={styles.sidebar}>
            <div className={styles.sectionHeading}>
              <span>FILES</span>
              <span className={styles.fileCount}>15 ITEMS</span>
            </div>

            <TreeView
              nodes={FILES}
              label='Project files'
              defaultExpanded={["src", "app"]}
              selected={selected}
              onSelectedChange={setSelected}
            />

            <div className={styles.treeHint}>
              <span className={styles.hintDot} />
              Select a file or folder
            </div>
          </aside>

          <main className={styles.details}>
            {selectedNode ? (
              <>
                <div className={styles.detailIcon}>
                  {isFolder ? (
                    <Folder
                      size={25}
                      strokeWidth={1.5}
                    />
                  ) : (
                    <FileCode2
                      size={25}
                      strokeWidth={1.5}
                    />
                  )}
                </div>

                <div className={styles.detailName}>{selectedNode.label}</div>

                <div className={styles.detailType}>{isFolder ? "Folder" : "File"}</div>

                <div className={styles.detailDivider} />

                <div className={styles.detailRows}>
                  <div className={styles.detailRow}>
                    <span>Location</span>
                    <span className={styles.path}>{result.path.join(" / ")}</span>
                  </div>

                  <div className={styles.detailRow}>
                    <span>Type</span>
                    <span>{isFolder ? "Directory" : selectedNode.label.split(".").pop()?.toUpperCase()}</span>
                  </div>

                  <div className={styles.detailRow}>
                    <span>Size</span>
                    <span>{selectedNode.meta || "—"}</span>
                  </div>

                  {isFolder && (
                    <div className={styles.detailRow}>
                      <span>Contents</span>
                      <span>{selectedNode.children.length} items</span>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className={styles.emptyState}>Select an item</div>
            )}
          </main>
        </div>

        <footer className={styles.footer}>
          <span>15 items</span>
          <span>Project files</span>
        </footer>
      </div>
    </section>
  );
}
