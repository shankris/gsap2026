/* src/demos/telephone-01/Demo.jsx */
"use client";

import { useState, useRef, useEffect, useLayoutEffect, useId, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import countries from "./countries.json";
import styles from "./Demo.module.css";
import { X } from "lucide-react";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

function getPathParamsForCorner({ cornerRadius, cornerSmoothing, roundingAndSmoothingBudget }) {
  let p = (1 + cornerSmoothing) * cornerRadius;
  const maxCornerSmoothing = roundingAndSmoothingBudget / cornerRadius - 1;

  cornerSmoothing = Math.min(cornerSmoothing, maxCornerSmoothing);
  p = Math.min(p, roundingAndSmoothingBudget);

  const arcMeasure = 90 * (1 - cornerSmoothing);
  const arcSectionLength = Math.sin(toRadians(arcMeasure / 2)) * cornerRadius * Math.sqrt(2);
  const angleAlpha = (90 - arcMeasure) / 2;
  const p3ToP4Distance = cornerRadius * Math.tan(toRadians(angleAlpha / 2));
  const angleBeta = 45 * cornerSmoothing;
  const c = p3ToP4Distance * Math.cos(toRadians(angleBeta));
  const d = c * Math.tan(toRadians(angleBeta));
  const b = (p - arcSectionLength - c - d) / 3;
  const a = 2 * b;

  return { a, b, c, d, p, arcSectionLength };
}

function getSquirclePath(width, height, cornerRadius = 12, cornerSmoothing = 1, inset = 0.5) {
  const w = width - inset * 2;
  const h = height - inset * 2;
  const budget = Math.min(w, h) / 2;
  const r = Math.min(Math.max(cornerRadius - inset, 0), budget);

  const p = getPathParamsForCorner({
    cornerRadius: r,
    cornerSmoothing,
    roundingAndSmoothingBudget: budget,
  });

  const a = p.a.toFixed(3);
  const b = p.b.toFixed(3);
  const c = p.c.toFixed(3);
  const d = p.d.toFixed(3);
  const arc = p.arcSectionLength.toFixed(3);
  const apb = (p.a + p.b).toFixed(3);
  const apbpc = (p.a + p.b + p.c).toFixed(3);
  const bpc = (p.b + p.c).toFixed(3);

  const startX = (w - p.p + inset).toFixed(3);
  const startY = inset.toFixed(3);
  const rightX = (w + inset).toFixed(3);
  const bottomY = (h + inset).toFixed(3);
  const leftX = inset.toFixed(3);
  const bottomStartX = (h - p.p + inset).toFixed(3);
  const leftBottomX = (p.p + inset).toFixed(3);
  const leftTopY = (p.p + inset).toFixed(3);

  return `M ${startX} ${startY} ` + `c ${a} 0 ${apb} 0 ${apbpc} ${d} ` + `a ${r} ${r} 0 0 1 ${arc} ${arc} ` + `c ${d} ${c} ${d} ${bpc} ${d} ${apbpc} ` + `L ${rightX} ${bottomStartX} ` + `c 0 ${a} 0 ${apb} -${d} ${apbpc} ` + `a ${r} ${r} 0 0 1 -${arc} ${arc} ` + `c -${c} ${d} -${bpc} ${d} -${apbpc} ${d} ` + `L ${leftBottomX} ${bottomY} ` + `c -${a} 0 -${apb} 0 -${apbpc} -${d} ` + `a ${r} ${r} 0 0 1 -${arc} -${arc} ` + `c -${d} -${c} -${d} -${bpc} -${d} -${apbpc} ` + `L ${leftX} ${leftTopY} ` + `c 0 -${a} 0 -${apb} ${d} -${apbpc} ` + `a ${r} ${r} 0 0 1 ${arc} -${arc} ` + `c ${c} -${d} ${bpc} -${d} ${apbpc} -${d} ` + `Z`;
}

export default function Demo({ className = "", property1 = "Frame 9", label = "Phone number", defaultValue, value, defaultCountry = "IN", onChange, onValueChange, onCountryChange, disabled = false, name = "phone", id, autoComplete = "tel-national", required = false }) {
  const generatedId = useId();
  const inputId = id || generatedId;

  const triggerRef = useRef(null);
  const inputContainerRef = useRef(null);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);
  const displayRef = useRef(null);
  const searchInputRef = useRef(null);
  const isSimulatingRef = useRef(false);
  const typingTimerRef = useRef(null);
  const autoTypeTimerRef = useRef(null);
  const autoTypeEndTimerRef = useRef(null);

  const [triggerWidth, setTriggerWidth] = useState(76);
  const [inputWidth, setInputWidth] = useState(304);

  const initialCountry = useMemo(() => countries.find((country) => country.region.toUpperCase() === defaultCountry.toUpperCase()) || countries[0], [defaultCountry]);

  const [selectedCountry, setSelectedCountry] = useState(initialCountry);
  const [isDropdownOpen, setIsDropdownOpen] = useState(property1 === "Variant3");
  const [searchQuery, setSearchQuery] = useState("");

  const initialValue = value !== undefined ? value : defaultValue !== undefined ? defaultValue : property1 === "Frame 10" || property1 === "Variant3" ? "76009 83428" : "";

  const [internalValue, setInternalValue] = useState(initialValue);
  const [isFocused, setIsFocused] = useState(property1 === "Frame 10" && !value);
  const [isTriggerHovered, setIsTriggerHovered] = useState(false);
  const [isInputHovered, setIsInputHovered] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [caretIndex, setCaretIndex] = useState(initialValue.length);
  const [caretX, setCaretX] = useState(16);
  const [hasSelection, setHasSelection] = useState(false);

  const currentValue = value !== undefined ? value : internalValue;
  const isFloating = isFocused || currentValue.length > 0;

  useIsomorphicLayoutEffect(() => {
    if (!triggerRef.current || !inputContainerRef.current) return;

    const updateSizes = () => {
      if (triggerRef.current) {
        setTriggerWidth(triggerRef.current.offsetWidth || 76);
      }

      if (inputContainerRef.current) {
        setInputWidth(inputContainerRef.current.offsetWidth || 304);
      }
    };

    updateSizes();

    const observer = new ResizeObserver(updateSizes);
    observer.observe(triggerRef.current);
    observer.observe(inputContainerRef.current);

    return () => observer.disconnect();
  }, []);

  const triggerPaths = useMemo(
    () => ({
      strokePath: getSquirclePath(triggerWidth, 60, 12, 1, 0.5),
      clipPath: getSquirclePath(triggerWidth, 60, 12, 1, 0),
    }),
    [triggerWidth],
  );

  const inputPaths = useMemo(
    () => ({
      strokePath: getSquirclePath(inputWidth, 60, 12, 1, 0.5),
      clipPath: getSquirclePath(inputWidth, 60, 12, 1, 0),
    }),
    [inputWidth],
  );

  useEffect(() => {
    if (value !== undefined) {
      setInternalValue(value);
      setCaretIndex(value.length);
    } else if ((property1 === "Frame 10" || property1 === "Variant3") && internalValue === "") {
      setInternalValue("76009 83428");
      setCaretIndex("76009 83428".length);
    } else if (property1 === "Frame 9" && internalValue === "76009 83428") {
      setInternalValue("");
      setCaretIndex(0);
    }

    if (property1 === "Variant3") {
      setIsDropdownOpen(true);
    } else if (property1 === "Frame 9" || property1 === "Frame 10") {
      setIsDropdownOpen(false);
    }
  }, [property1, value]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      if (autoTypeTimerRef.current) clearInterval(autoTypeTimerRef.current);
      if (autoTypeEndTimerRef.current) clearTimeout(autoTypeEndTimerRef.current);
    };
  }, []);

  const characters = useMemo(
    () =>
      Array.from(currentValue).map((char, index) => ({
        id: `${index}-${char}`,
        char,
      })),
    [currentValue],
  );

  const syncScroll = () => {
    if (displayRef.current && inputRef.current) {
      displayRef.current.scrollLeft = inputRef.current.scrollLeft;
    }
  };

  const syncFromInput = (isKeystroke = false) => {
    if (!inputRef.current) return;

    const input = inputRef.current;
    const start = input.selectionStart ?? currentValue.length;
    const end = input.selectionEnd ?? start;

    setCaretIndex(start);
    setHasSelection(end > start);
    syncScroll();

    if (isKeystroke) {
      setIsTyping(true);

      if (typingTimerRef.current) {
        clearTimeout(typingTimerRef.current);
      }

      typingTimerRef.current = setTimeout(() => {
        setIsTyping(false);
      }, 380);
    }
  };

  const syncCaretX = () => {
    if (!inputRef.current) return;

    const scrollLeft = inputRef.current.scrollLeft || 0;

    if (caretIndex === 0 || currentValue.length === 0) {
      setCaretX(16 - scrollLeft);
      return;
    }

    if (!displayRef.current) return;

    const targetIndex = Math.min(caretIndex - 1, currentValue.length - 1);
    const charElement = displayRef.current.querySelector(`[data-char-index="${targetIndex}"]`);

    if (charElement) {
      setCaretX(16 + charElement.offsetLeft + charElement.offsetWidth - scrollLeft);
    }
  };

  useIsomorphicLayoutEffect(() => {
    syncCaretX();

    const frameId = requestAnimationFrame(syncCaretX);
    return () => cancelAnimationFrame(frameId);
  }, [currentValue, caretIndex]);

  const handleChange = (event) => {
    const rawValue = event.target.value;
    const cleanValue = rawValue.replace(/[^\d\s]/g, "");

    if (value === undefined) {
      setInternalValue(cleanValue);
    }

    onChange?.(event);
    onValueChange?.(cleanValue);

    requestAnimationFrame(() => syncFromInput(true));
  };

  const handleClear = () => {
    if (value === undefined) {
      setInternalValue("");
    }

    setCaretIndex(0);
    onValueChange?.("");
    inputRef.current?.focus();
    requestAnimationFrame(syncScroll);
  };

  const handleAutoType = (demoNumber = "76009 83428") => {
    if (isSimulatingRef.current || value !== undefined) return;

    isSimulatingRef.current = true;
    setInternalValue("");
    setCaretIndex(0);
    setIsFocused(true);
    setIsTyping(true);

    let index = 0;

    autoTypeTimerRef.current = setInterval(() => {
      if (index < demoNumber.length) {
        const nextValue = demoNumber.slice(0, index + 1);

        setInternalValue(nextValue);
        setCaretIndex(nextValue.length);
        setIsTyping(true);
        onValueChange?.(nextValue);

        index++;
        requestAnimationFrame(syncScroll);
      } else {
        clearInterval(autoTypeTimerRef.current);
        isSimulatingRef.current = false;

        autoTypeEndTimerRef.current = setTimeout(() => {
          setIsTyping(false);
        }, 380);
      }
    }, 60);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      const target = event.target;

      if (triggerRef.current?.contains(target) || dropdownRef.current?.contains(target)) {
        return;
      }

      setIsDropdownOpen(false);
    };

    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDropdownOpen]);

  useEffect(() => {
    if (isDropdownOpen) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);

      return () => clearTimeout(timer);
    }

    setSearchQuery("");
  }, [isDropdownOpen]);

  const filteredCountries = useMemo(() => {
    if (!searchQuery.trim()) return countries;

    const query = searchQuery.trim().toLowerCase();
    const cleanQuery = query.replace(/^\+/, "");

    return countries.filter((country) => country.country.toLowerCase().includes(query) || country.region.toLowerCase().includes(query) || country.dialCode.toLowerCase().includes(query) || country.dialCode.replace(/^\+/, "").startsWith(cleanQuery));
  }, [searchQuery]);

  const handleSelectCountry = (country) => {
    setSelectedCountry(country);
    onCountryChange?.(country);
    setIsDropdownOpen(false);
    inputRef.current?.focus();
  };

  const triggerBorderColor = useMemo(() => {
    if (isDropdownOpen || isFocused) return "#626467";
    if (isTriggerHovered) return "#B0B7C3";
    return "#D7DADC";
  }, [isDropdownOpen, isFocused, isTriggerHovered]);

  const inputBorderColor = useMemo(() => {
    if (isFocused) return "#626467";
    if (isInputHovered) return "#B0B7C3";
    return "#D8DEE9";
  }, [isFocused, isInputHovered]);

  return (
    <div className={`${styles.demo} ${className}`}>
      <div className={styles.wrapper}>
        <div className={styles.inputRow}>
          <button
            ref={triggerRef}
            type='button'
            onClick={() => setIsDropdownOpen((previous) => !previous)}
            onMouseEnter={() => setIsTriggerHovered(true)}
            onMouseLeave={() => setIsTriggerHovered(false)}
            disabled={disabled}
            className={styles.countryTrigger}
            style={{ clipPath: `path('${triggerPaths.clipPath}')` }}
            title='Select country code'
            aria-expanded={isDropdownOpen}
            aria-haspopup='listbox'
          >
            <svg
              aria-hidden='true'
              className={styles.triggerBorder}
              viewBox={`0 0 ${triggerWidth} 60`}
              fill='none'
            >
              <path
                d={triggerPaths.strokePath}
                fill='#FFFFFF'
                stroke={triggerBorderColor}
                strokeWidth='1'
              />
            </svg>

            <span className={styles.dialCode}>{selectedCountry.dialCode}</span>

            <motion.span
              animate={{ rotate: isDropdownOpen ? 180 : 0 }}
              transition={{ duration: 0.2 }}
              className={styles.chevron}
            >
              <ChevronIcon />
            </motion.span>
          </button>

          <div
            ref={inputContainerRef}
            onMouseEnter={() => setIsInputHovered(true)}
            onMouseLeave={() => setIsInputHovered(false)}
            onClick={() => inputRef.current?.focus()}
            className={styles.inputContainer}
            style={{ clipPath: `path('${inputPaths.clipPath}')` }}
          >
            <svg
              aria-hidden='true'
              className={styles.inputBorder}
              viewBox={`0 0 ${inputWidth} 60`}
              fill='none'
            >
              <path
                d={inputPaths.strokePath}
                fill='#FFFFFF'
                stroke={inputBorderColor}
                strokeWidth='1'
              />
            </svg>

            <motion.label
              htmlFor={inputId}
              initial={false}
              animate={{
                y: isFloating ? 11.5 : 23,
                scale: isFloating ? 0.857 : 1,
                color: isFocused ? "#626467" : "#98A2B3",
              }}
              transition={{
                type: "spring",
                stiffness: 400,
                damping: 30,
                mass: 0.8,
              }}
              className={styles.floatingLabel}
            >
              {label}
            </motion.label>

            <div
              ref={displayRef}
              aria-hidden='true'
              className={styles.characterDisplay}
            >
              <AnimatePresence
                mode='popLayout'
                initial={false}
              >
                {characters.map((item, index) => (
                  <motion.span
                    key={item.id}
                    data-char-index={index}
                    initial={{
                      opacity: 0,
                      y: 3,
                      scale: 0.9,
                      filter: "blur(2px)",
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      filter: "blur(0px)",
                    }}
                    exit={{
                      opacity: 0,
                      y: -3,
                      scale: 0.9,
                      filter: "blur(2px)",
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 550,
                      damping: 30,
                      mass: 0.4,
                    }}
                    className={styles.character}
                  >
                    {item.char}
                  </motion.span>
                ))}
              </AnimatePresence>
            </div>

            <motion.div
              aria-hidden='true'
              className={styles.customCaret}
              animate={{
                x: caretX,
                opacity: !isFocused || hasSelection ? 0 : isTyping ? 1 : [1, 1, 0, 0, 1],
              }}
              transition={{
                x: {
                  type: "spring",
                  stiffness: 480,
                  damping: 30,
                  mass: 0.45,
                },
                opacity:
                  isTyping || !isFocused || hasSelection
                    ? { duration: 0.15 }
                    : {
                        duration: 1,
                        repeat: Infinity,
                        times: [0, 0.45, 0.5, 0.95, 1],
                        ease: "linear",
                      },
              }}
            />

            <input
              ref={inputRef}
              id={inputId}
              name={name}
              type='tel'
              inputMode='numeric'
              value={currentValue}
              disabled={disabled}
              required={required}
              autoComplete={autoComplete}
              onChange={handleChange}
              onScroll={() => {
                syncScroll();
                syncCaretX();
              }}
              onClick={() => syncFromInput(false)}
              onKeyDown={() => requestAnimationFrame(() => syncFromInput(true))}
              onKeyUp={() => syncFromInput(false)}
              onSelect={() => syncFromInput(false)}
              onFocus={() => {
                setIsFocused(true);
                syncFromInput(false);
              }}
              onBlur={() => setIsFocused(false)}
              className={styles.nativeInput}
            />

            <div className={styles.inputActions}>
              <AnimatePresence>
                {currentValue.length > 0 && !disabled && (
                  <motion.button
                    key='clear-btn'
                    type='button'
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.15 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleClear();
                    }}
                    className={styles.clearButton}
                    title='Clear number'
                    aria-label='Clear phone number'
                  >
                    <X size={12} />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {isDropdownOpen && (
            <motion.div
              ref={dropdownRef}
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className={styles.dropdown}
            >
              <div className={styles.searchHeader}>
                <span className={styles.searchIcon}>
                  <SearchIcon />
                </span>

                <input
                  ref={searchInputRef}
                  type='text'
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder='Search country or code'
                  className={styles.searchInput}
                />

                {searchQuery && (
                  <button
                    type='button'
                    onClick={() => setSearchQuery("")}
                    className={styles.clearSearch}
                    aria-label='Clear search'
                  >
                    <CloseIcon />
                  </button>
                )}
              </div>

              <div
                role='listbox'
                className={styles.countryList}
              >
                {filteredCountries.length === 0 ? (
                  <div className={styles.noResults}>No country found matching &ldquo;{searchQuery}&rdquo;</div>
                ) : (
                  filteredCountries.map((country) => {
                    const isSelected = selectedCountry.region === country.region;

                    return (
                      <button
                        key={`${country.region}-${country.dialCode}`}
                        type='button'
                        role='option'
                        aria-selected={isSelected}
                        onClick={() => handleSelectCountry(country)}
                        className={`${styles.countryOption} ${isSelected ? styles.selectedCountry : ""}`}
                      >
                        <span className={styles.regionBadge}>{country.region}</span>

                        <span className={styles.countryName}>{country.country}</span>

                        <span className={styles.countryDialCode}>{country.dialCode}</span>

                        <span className={styles.selectedCheck}>{isSelected && <CheckIcon />}</span>
                      </button>
                    );
                  })
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function ChevronIcon() {
  return (
    <svg
      viewBox='0 0 24 24'
      fill='none'
      aria-hidden='true'
    >
      <path
        d='M16 10L12 14L8 10'
        stroke='currentColor'
        strokeWidth='2'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </svg>
  );
}

function SparkleIcon() {
  return (
    <svg
      viewBox='0 0 16 17'
      fill='none'
      aria-hidden='true'
    >
      <path
        d='M10 2L11.5 5.5L15 7L11.5 8.5L10 12L8.5 8.5L5 7L8.5 5.5L10 2Z'
        fill='currentColor'
      />
      <path
        d='M3.5 10.5L4.5 12.5L6.5 13.5L4.5 14.5L3.5 16.5L2.5 14.5L0.5 13.5L2.5 12.5L3.5 10.5Z'
        fill='currentColor'
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      viewBox='0 0 10 10'
      fill='none'
      aria-hidden='true'
    >
      <path
        d='M1.5 1.5L8.5 8.5M8.5 1.5L1.5 8.5'
        stroke='currentColor'
        strokeWidth='1.5'
        strokeLinecap='round'
      />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      viewBox='0 0 20 20'
      fill='none'
      aria-hidden='true'
    >
      <path
        d='M14.6667 9C14.6667 12.1296 12.1296 14.6667 9 14.6667C5.87039 14.6667 3.33333 12.1296 3.33333 9C3.33333 5.87039 5.87039 3.33333 9 3.33333C12.1296 3.33333 14.6667 5.87039 14.6667 9Z'
        stroke='currentColor'
        strokeWidth='1.41667'
      />
      <path
        d='M13.3333 13.3333L17.0833 17.0833'
        stroke='currentColor'
        strokeWidth='1.41667'
        strokeLinecap='round'
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox='0 0 20 20'
      fill='none'
      aria-hidden='true'
    >
      <path
        d='M4.16667 10L7.5 13.3333L15.8333 5'
        stroke='currentColor'
        strokeWidth='1.5'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </svg>
  );
}
