// src/demos/tree-01/components/TreeView.jsx

"use client";

import { useCallback, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { File, FileCode2, FileImage, FileJson, FileText, Folder, FolderOpen } from "lucide-react";
import styles from "./TreeView.module.css";

const EASE = [0.23, 1, 0.32, 1];

const SMALL = {
  type: "spring",
  stiffness: 700,
  damping: 46,
  mass: 0.5,
};

const OPEN_HEIGHT = { duration: 0.28, ease: EASE };
const OPEN_OPACITY = { duration: 0.18, ease: EASE };
const CLOSE_HEIGHT = { duration: 0.2, ease: [0.4, 0, 1, 1] };
const CLOSE_OPACITY = { duration: 0.14, ease: [0.4, 0, 1, 1] };
const STILL = { duration: 0 };

function flatten(nodes, openSet, level = 1, parentId = null, result = []) {
  nodes.forEach((node, index) => {
    const children = node.children ?? [];
    const branch = children.length > 0;
    const open = branch && openSet.has(node.id);

    result.push({
      node,
      level,
      parentId,
      posInSet: index + 1,
      setSize: nodes.length,
      branch,
      open,
    });

    if (open) {
      flatten(children, openSet, level + 1, node.id, result);
    }
  });

  return result;
}

function FileIcon({ node, open }) {
  if (node.children?.length) {
    return open ? <FolderOpen /> : <Folder />;
  }

  const extension = node.label.split(".").pop()?.toLowerCase();

  if (["js", "jsx", "ts", "tsx", "css", "html"].includes(extension)) {
    return <FileCode2 />;
  }

  if (["json"].includes(extension)) {
    return <FileJson />;
  }

  if (["png", "jpg", "jpeg", "svg", "webp"].includes(extension)) {
    return <FileImage />;
  }

  if (["md", "txt", "doc", "docx"].includes(extension)) {
    return <FileText />;
  }

  return <File />;
}

function Caret({ open }) {
  const reduced = useReducedMotion();

  return (
    <motion.span
      aria-hidden='true'
      className={styles.caret}
      initial={false}
      animate={{ rotate: open ? 90 : 0 }}
      transition={reduced ? STILL : SMALL}
    >
      <svg
        viewBox='0 0 12 12'
        width='10'
        height='10'
        focusable='false'
      >
        <path
          d='M4.5 2.5 8 6l-3.5 3.5'
          fill='none'
          stroke='currentColor'
          strokeWidth='1.6'
          strokeLinecap='round'
          strokeLinejoin='round'
        />
      </svg>
    </motion.span>
  );
}

export default function TreeView({ nodes, label = "Tree", expanded, defaultExpanded = [], onExpandedChange, selected, defaultSelected = null, onSelectedChange, className = "" }) {
  const reduced = useReducedMotion();
  const hintId = useId();

  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const [internalSelected, setInternalSelected] = useState(defaultSelected);
  const [focusId, setFocusId] = useState(null);

  const expandedControlled = expanded !== undefined;
  const selectedControlled = selected !== undefined;

  const openList = expandedControlled ? expanded : internalExpanded;
  const selectedId = selectedControlled ? selected : internalSelected;
  const openSet = useMemo(() => new Set(openList), [openList]);

  const rows = useMemo(() => flatten(nodes, openSet), [nodes, openSet]);

  const visibleIds = useMemo(() => new Set(rows.map((row) => row.node.id)), [rows]);

  const tabStop = visibleIds.has(focusId) ? focusId : visibleIds.has(selectedId) ? selectedId : (rows[0]?.node.id ?? null);

  const rowRefs = useRef(new Map());

  const register = useCallback((id, element) => {
    if (element) {
      rowRefs.current.set(id, element);
    } else {
      rowRefs.current.delete(id);
    }
  }, []);

  const focusRow = useCallback((id) => {
    setFocusId(id);
    rowRefs.current.get(id)?.focus();
  }, []);

  const setOpen = useCallback(
    (next) => {
      if (!expandedControlled) {
        setInternalExpanded(next);
      }

      onExpandedChange?.(next);
    },
    [expandedControlled, onExpandedChange],
  );

  const toggle = useCallback(
    (id) => {
      const next = openList.includes(id) ? openList.filter((value) => value !== id) : [...openList, id];

      setOpen(next);
    },
    [openList, setOpen],
  );

  const select = useCallback(
    (id) => {
      if (!selectedControlled) {
        setInternalSelected(id);
      }

      onSelectedChange?.(id);
    },
    [selectedControlled, onSelectedChange],
  );

  const handleKeyDown = useCallback(
    (event, row) => {
      const currentIndex = rows.findIndex((item) => item.node.id === row.node.id);

      const moveTo = (index) => {
        const target = rows[index];

        if (target) {
          focusRow(target.node.id);
        }
      };

      switch (event.key) {
        case "ArrowDown":
          event.preventDefault();
          moveTo(currentIndex + 1);
          return;

        case "ArrowUp":
          event.preventDefault();
          moveTo(currentIndex - 1);
          return;

        case "ArrowRight":
          event.preventDefault();

          if (row.branch && !row.open) {
            toggle(row.node.id);
          } else if (row.open) {
            moveTo(currentIndex + 1);
          }
          return;

        case "ArrowLeft":
          event.preventDefault();

          if (row.open) {
            toggle(row.node.id);
          } else if (row.parentId) {
            focusRow(row.parentId);
          }
          return;

        case "Home":
          event.preventDefault();
          moveTo(0);
          return;

        case "End":
          event.preventDefault();
          moveTo(rows.length - 1);
          return;

        case "Enter":
        case " ":
          event.preventDefault();
          select(row.node.id);

          if (row.branch) {
            toggle(row.node.id);
          }
          return;

        default:
          break;
      }

      if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
        const letter = event.key.toLowerCase();

        for (let step = 1; step <= rows.length; step += 1) {
          const candidate = rows[(currentIndex + step) % rows.length];

          if (candidate.node.label.toLowerCase().startsWith(letter)) {
            event.preventDefault();
            focusRow(candidate.node.id);
            return;
          }
        }
      }
    },
    [rows, focusRow, toggle, select],
  );

  const renderNodes = (list) =>
    list.map((node) => {
      const row = rows.find((item) => item.node.id === node.id);

      if (!row) {
        return null;
      }

      const isSelected = selectedId === node.id;
      const hasChildren = row.branch;

      return (
        <li
          key={node.id}
          role='none'
          className={styles.item}
        >
          <div
            ref={(element) => register(node.id, element)}
            role='treeitem'
            aria-level={row.level}
            aria-posinset={row.posInSet}
            aria-setsize={row.setSize}
            aria-expanded={hasChildren ? row.open : undefined}
            aria-selected={isSelected}
            aria-describedby={hintId}
            tabIndex={tabStop === node.id ? 0 : -1}
            className={`${styles.row} ${isSelected ? styles.selected : ""}`}
            onFocus={() => setFocusId(node.id)}
            onKeyDown={(event) => handleKeyDown(event, row)}
            onClick={() => {
              select(node.id);
              focusRow(node.id);

              if (hasChildren) {
                toggle(node.id);
              }
            }}
          >
            {hasChildren ? <Caret open={row.open} /> : <span className={styles.caretPlaceholder} />}

            <span
              className={styles.fileIcon}
              aria-hidden='true'
            >
              <FileIcon
                node={node}
                open={row.open}
              />
            </span>

            <span className={styles.nodeLabel}>{node.label}</span>

            {node.meta && <span className={styles.meta}>{node.meta}</span>}
          </div>

          {hasChildren && (
            <AnimatePresence initial={false}>
              {row.open && (
                <motion.ul
                  key='children'
                  role='group'
                  className={styles.children}
                  initial={reduced ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={
                    reduced
                      ? { opacity: 0, transition: STILL }
                      : {
                          height: 0,
                          opacity: 0,
                          transition: {
                            height: CLOSE_HEIGHT,
                            opacity: CLOSE_OPACITY,
                          },
                        }
                  }
                  transition={
                    reduced
                      ? STILL
                      : {
                          height: OPEN_HEIGHT,
                          opacity: OPEN_OPACITY,
                        }
                  }
                >
                  {renderNodes(node.children ?? [])}
                </motion.ul>
              )}
            </AnimatePresence>
          )}
        </li>
      );
    });

  return (
    <div className={`${styles.tree} ${className}`}>
      <ul
        role='tree'
        aria-label={label}
        className={styles.list}
      >
        {renderNodes(nodes)}
      </ul>

      <span
        id={hintId}
        className={styles.srOnly}
      >
        Use the arrow keys to move. Right expands a folder, left collapses it or moves to its parent. Home and End jump to the first and last items. Type a letter to jump to the next matching name.
      </span>
    </div>
  );
}
