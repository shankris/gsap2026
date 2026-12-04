"use client";

// src/demos/context-02/Demo.jsx

import { useState } from "react";
import { Copy, Download, FileText, FolderOpen, Info, Pencil, Trash2 } from "lucide-react";
import ContextMenu from "./components/ContextMenu";
import styles from "./Demo.module.css";

const initialAssets = [
  { id: 1, name: "Brand guidelines.pdf", size: "2.4 MB", type: "pdf" },
  { id: 2, name: "Homepage design.fig", size: "8.1 MB", type: "fig" },
  { id: 3, name: "Product images.zip", size: "14.6 MB", type: "zip" },
  { id: 4, name: "Project brief.docx", size: "840 KB", type: "doc" },
];

export default function Demo() {
  const [assets, setAssets] = useState(initialAssets);
  const [message, setMessage] = useState("");

  function showMessage(text) {
    setMessage(text);

    window.clearTimeout(showMessage.timer);
    showMessage.timer = window.setTimeout(() => setMessage(""), 2500);
  }

  function renameAsset(asset) {
    const newName = window.prompt("Rename file", asset.name);

    if (!newName?.trim()) return;

    setAssets((current) => current.map((item) => (item.id === asset.id ? { ...item, name: newName.trim() } : item)));

    showMessage(`Renamed to ${newName.trim()}`);
  }

  async function copyLink(asset) {
    const link = `https://example.com/assets/${asset.id}`;

    try {
      await navigator.clipboard.writeText(link);
      showMessage("Link copied to clipboard");
    } catch {
      showMessage("Unable to copy link");
    }
  }

  function trashAsset(asset) {
    setAssets((current) => current.filter((item) => item.id !== asset.id));

    showMessage(`${asset.name} moved to trash`);
  }

  function getItems(asset) {
    return [
      {
        id: "open",
        label: "Open",
        shortcut: "↵",
        icon: <FolderOpen size={15} />,
        onSelect: () => showMessage(`Opening ${asset.name}`),
      },
      {
        id: "rename",
        label: "Rename",
        shortcut: "F2",
        icon: <Pencil size={15} />,
        onSelect: () => renameAsset(asset),
      },
      {
        id: "copy",
        label: "Copy link",
        shortcut: "⌘L",
        icon: <Copy size={15} />,
        onSelect: () => copyLink(asset),
      },
      {
        id: "download",
        label: "Download",
        icon: <Download size={15} />,
        onSelect: () => showMessage(`Downloading ${asset.name}`),
      },
      {
        id: "info",
        label: "Get info",
        icon: <Info size={15} />,
        disabled: true,
      },
      {
        id: "separator",
        type: "separator",
      },
      {
        id: "trash",
        label: "Move to trash",
        shortcut: "⌫",
        icon: <Trash2 size={15} />,
        onSelect: () => trashAsset(asset),
      },
    ];
  }

  return (
    <div className={styles.demo}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <div className={styles.eyebrow}>WORKSPACE</div>
            <h3>Project assets</h3>
            <p>Right-click an item to see its actions.</p>
          </div>

          <span className={styles.count}>{assets.length} files</span>
        </div>

        <div className={styles.columnHeader}>
          <span>Name</span>
          <span>Size</span>
        </div>

        <div className={styles.assetList}>
          {assets.length > 0 ? (
            assets.map((asset) => (
              <ContextMenu
                key={asset.id}
                items={getItems(asset)}
                label={`Actions for ${asset.name}`}
                className={styles.assetRow}
              >
                <div className={styles.assetName}>
                  <div className={styles.fileIcon}>
                    <FileText size={17} />
                  </div>

                  <span>{asset.name}</span>
                </div>

                <span className={styles.assetSize}>{asset.size}</span>
              </ContextMenu>
            ))
          ) : (
            <div className={styles.empty}>No files remaining.</div>
          )}
        </div>

        <div className={styles.panelFooter}>
          <span className={styles.mouseIcon}>⋯</span>
          Right-click or long-press a file for more options
        </div>
      </section>

      {message && (
        <div
          className={styles.toast}
          role='status'
        >
          {message}
        </div>
      )}
    </div>
  );
}
