/* src/demos/command-01/Demo.jsx */
"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ChartNoAxesColumn, CornerDownLeft, Home, Inbox, Layers, Plus, Search, Settings, UserPlus, X } from "lucide-react";
import styles from "./Demo.module.css";

const DEFAULT_GROUPS = [
  {
    heading: "Go to",
    items: [
      {
        id: "goto-home",
        label: "Home",
        icon: Home,
        shortcuts: ["G", "H"],
        keywords: ["dashboard", "main", "overview"],
      },
      {
        id: "goto-inbox",
        label: "Inbox",
        icon: Inbox,
        shortcuts: ["G", "I"],
        keywords: ["notifications", "messages", "alerts"],
      },
      {
        id: "goto-projects",
        label: "Projects",
        icon: Layers,
        shortcuts: ["G", "P"],
        keywords: ["kanban", "boards", "tasks"],
      },
      {
        id: "goto-reports",
        label: "Reports",
        icon: ChartNoAxesColumn,
        shortcuts: ["G", "R"],
        keywords: ["insights", "data", "sales", "analytics"],
      },
      {
        id: "goto-settings",
        label: "Settings",
        icon: Settings,
        shortcuts: ["G", "S"],
        keywords: ["preferences", "account", "profile"],
      },
    ],
  },
  {
    heading: "Actions",
    items: [
      {
        id: "action-new-project",
        label: "New project",
        icon: Plus,
        shortcuts: ["C"],
        keywords: ["create", "add", "make", "new"],
      },
      {
        id: "action-invite",
        label: "Invite teammates",
        icon: UserPlus,
        shortcuts: ["I"],
        keywords: ["team", "member", "share", "people"],
      },
    ],
  },
];

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const REDUCED_MOTION = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const rowDelay = (index) => (index < 0 ? styles.rowMinus1 : styles[`row${Math.min(index, 10)}`]);

function matches(query, ...fields) {
  if (!query) return true;

  return fields.some((field) => {
    const values = Array.isArray(field) ? field : [field];

    return values.some((value) => value?.toLowerCase().includes(query));
  });
}

function KeyCap({ children, className = "" }) {
  return <kbd className={`${styles.keyCap} ${className}`}>{children}</kbd>;
}

function SearchField({ inputRef, value, onValueChange, placeholder, listId, activeId }) {
  return (
    <div className={`${styles.searchField} ${styles.rise} ${rowDelay(-1)}`}>
      <span className={styles.searchIcon}>
        <Search
          size={16}
          strokeWidth={1.8}
        />
      </span>
      <input
        ref={inputRef}
        type='text'
        role='combobox'
        aria-expanded='true'
        aria-controls={listId}
        aria-activedescendant={activeId}
        aria-autocomplete='list'
        aria-label={placeholder}
        autoComplete='off'
        spellCheck={false}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        placeholder={placeholder}
      />
      {value ? (
        <button
          type='button'
          className={styles.clearButton}
          aria-label='Clear search'
          onClick={() => {
            onValueChange("");
            inputRef.current?.focus();
          }}
        >
          <X
            size={15}
            strokeWidth={1.8}
          />
        </button>
      ) : (
        <span className={styles.searchShortcut}>
          <KeyCap>Ctrl</KeyCap>
          <KeyCap>K</KeyCap>
        </span>
      )}
    </div>
  );
}

function ResultList({ groups, activeIndex, onActiveChange, listId, query }) {
  const listRef = useRef(null);
  const pillRef = useRef(null);
  const shown = useRef(false);
  const pointerIndex = useRef(-1);
  const animationRef = useRef(null);

  const starts = [];
  let total = 0;

  groups.forEach((group) => {
    starts.push(total);
    total += group.rows.length;
  });

  const signature = groups.map((group) => group.rows.map((row) => row.id).join(",")).join("|");

  useLayoutEffect(() => {
    const list = listRef.current;
    const pill = pillRef.current;

    if (!list || !pill) return;

    const place = () => {
      const row = list.querySelector(`[data-palette-index="${activeIndex}"]`);

      if (!row) {
        pill.style.opacity = "0";
        return;
      }

      const rowRect = row.getBoundingClientRect();
      const listRect = list.getBoundingClientRect();

      pill.style.transform = `translate(${rowRect.left - listRect.left + list.scrollLeft}px, ${rowRect.top - listRect.top + list.scrollTop}px)`;
      pill.style.width = `${rowRect.width}px`;
      pill.style.height = `${rowRect.height}px`;
      pill.style.opacity = "1";
    };

    place();

    const observer = new ResizeObserver(place);
    observer.observe(list);

    return () => observer.disconnect();
  }, [activeIndex, signature]);

  useEffect(() => {
    const list = listRef.current;

    if (!list || pointerIndex.current === activeIndex) return;

    if (activeIndex <= 0) {
      list.scrollTop = 0;
      return;
    }

    const row = list.querySelector(`[data-palette-index="${activeIndex}"]`);

    if (!row) return;

    const top = row.offsetTop - 8;
    const bottom = row.offsetTop + row.offsetHeight + 8;

    if (top < list.scrollTop) {
      list.scrollTop = top;
    } else if (bottom > list.scrollTop + list.clientHeight) {
      list.scrollTop = bottom - list.clientHeight;
    }
  }, [activeIndex]);

  return (
    <div
      ref={listRef}
      id={listId}
      role='listbox'
      className={styles.resultList}
    >
      <span
        ref={pillRef}
        aria-hidden='true'
        className={styles.activePill}
      />

      {total === 0 ? <div className={`${styles.emptyState} ${styles.rise}`}>No results for &ldquo;{query.trim()}&rdquo;</div> : null}

      {groups.map((group, groupIndex) => (
        <div
          key={group.heading || groupIndex}
          role='group'
          aria-label={group.heading}
          className={groupIndex > 0 ? styles.groupSpacing : ""}
        >
          <div className={`${styles.groupHeading} ${styles.rise} ${rowDelay(starts[groupIndex] - 1)}`}>
            {group.heading}
            <span> · {group.rows.length}</span>
          </div>

          {group.rows.map((row, rowIndex) => {
            const index = starts[groupIndex] + rowIndex;
            const Icon = row.icon;

            return (
              <div
                key={row.id}
                id={`${listId}-${index}`}
                role='option'
                data-palette-index={index}
                aria-selected={index === activeIndex}
                aria-disabled={row.disabled || undefined}
                onPointerMove={() => {
                  if (index === activeIndex || row.disabled) return;

                  pointerIndex.current = index;
                  onActiveChange(index);
                }}
                onClick={() => {
                  if (!row.disabled) row.onSelect();
                }}
                className={`${styles.resultRow} ${row.disabled ? styles.disabled : ""}`}
              >
                <span className={`${styles.rowIcon} ${styles.cell} ${rowDelay(index)} ${styles.col0}`}>
                  <Icon
                    size={16}
                    strokeWidth={1.8}
                  />
                </span>

                <span className={`${styles.rowLabel} ${styles.cell} ${rowDelay(index)} ${styles.col1}`}>{row.label}</span>

                {row.tag || row.shortcuts?.length ? (
                  <span className={`${styles.rowTrailing} ${styles.cell} ${rowDelay(index)} ${styles.col2}`}>
                    {row.tag ? <span>{row.tag}</span> : null}

                    {row.shortcuts?.map((key, keyIndex) => (
                      <KeyCap
                        key={`${key}-${keyIndex}`}
                        className={styles.rowKey}
                      >
                        {key}
                      </KeyCap>
                    ))}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function Hints() {
  return (
    <div className={`${styles.hints} ${styles.rise} ${rowDelay(7)}`}>
      <span className={styles.hint}>
        <span className={styles.hintKeys}>
          <KeyCap>
            <ArrowUp size={12} />
          </KeyCap>
          <KeyCap>
            <ArrowDown size={12} />
          </KeyCap>
        </span>
        <span>Move</span>
      </span>

      <span className={styles.hint}>
        <KeyCap>
          <CornerDownLeft size={12} />
        </KeyCap>
        <span>Open</span>
      </span>
    </div>
  );
}

function moveActive(event, count, setActive) {
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
    return false;
  }

  event.preventDefault();

  const step = event.key === "ArrowDown" ? 1 : -1;

  setActive((current) => (count ? (current + step + count) % count : 0));

  return true;
}

export default function Command01() {
  const listId = useId();
  const inputRef = useRef(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleShortcut);

    return () => {
      window.removeEventListener("keydown", handleShortcut);
    };
  }, []);

  const normalizedQuery = query.trim().toLowerCase();

  const groups = DEFAULT_GROUPS.map((group) => ({
    heading: group.heading,
    rows: group.items
      .filter((item) => matches(normalizedQuery, item.label, item.tag, item.keywords))
      .map((item) => ({
        ...item,
        onSelect: () => {
          console.log("Selected:", item.id);
        },
      })),
  })).filter((group) => group.rows.length > 0);

  const flat = groups.flatMap((group) => group.rows);
  const current = Math.min(active, Math.max(0, flat.length - 1));

  return (
    <section className={styles.demo}>
      <div
        className={styles.palette}
        data-variant='linear'
        onKeyDown={(event) => {
          if (event.target !== inputRef.current) return;

          if (moveActive(event, flat.length, setActive)) return;

          if (event.key === "Enter") {
            event.preventDefault();

            const row = flat[current];

            if (row && !row.disabled) row.onSelect();
          } else if (event.key === "Escape" && query) {
            event.preventDefault();
            setQuery("");
          }
        }}
      >
        <SearchField
          inputRef={inputRef}
          value={query}
          onValueChange={(value) => {
            setQuery(value);
            setActive(0);
          }}
          placeholder='Search pages, projects and actions'
          listId={listId}
          activeId={flat.length ? `${listId}-${current}` : undefined}
        />

        <ResultList
          groups={groups}
          activeIndex={flat.length ? current : -1}
          onActiveChange={setActive}
          listId={listId}
          query={query}
        />

        <Hints />
      </div>
      <div className={styles.searchPrompt}>Place the cursor in the search box to view available actions.</div>
    </section>
  );
}
