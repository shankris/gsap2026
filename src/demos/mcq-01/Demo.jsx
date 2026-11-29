/* src/demos/mcq-01/Demo.jsx */
"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";

import questions from "./data.json";
import styles from "./Demo.module.css";

export default function Mcq01() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [customAnswers, setCustomAnswers] = useState({});
  const [skipped, setSkipped] = useState([]);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const currentQuestion = questions[currentIndex];
  const currentAnswer = answers[currentQuestion?.name];
  const currentCustomAnswer = customAnswers[currentQuestion?.name] || "";

  const progress = submitted ? 100 : ((currentIndex + 1) / questions.length) * 100;

  useEffect(() => {
    function handleKeyDown(event) {
      const target = event.target;
      const isTyping = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;

      const shortcutIndex = currentQuestion.choices.findIndex((_, index) => event.key.toLowerCase() === String.fromCharCode(97 + index));

      if (shortcutIndex !== -1) {
        event.preventDefault();
        handleChoice(currentQuestion.choices[shortcutIndex].value);
        return;
      }

      if (isTyping || submitted) return;

      if (event.key === "ArrowLeft" && currentIndex > 0) {
        setCurrentIndex((index) => index - 1);
        setError("");
      }

      if (event.key === "ArrowRight" && currentIndex < questions.length - 1) {
        handleNext();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  function updateAnswer(value) {
    setAnswers((previous) => ({
      ...previous,
      [currentQuestion.name]: value,
    }));

    setSkipped((previous) => previous.filter((name) => name !== currentQuestion.name));

    setError("");
  }

  function handleChoice(value) {
    if (currentQuestion.multiple) {
      const selected = Array.isArray(currentAnswer) ? currentAnswer : [];
      const nextAnswer = selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value];

      updateAnswer(nextAnswer);
    } else {
      updateAnswer(value);
    }
  }

  function handleCustomAnswer(value) {
    setCustomAnswers((previous) => ({
      ...previous,
      [currentQuestion.name]: value,
    }));

    if (value.trim()) {
      setSkipped((previous) => previous.filter((name) => name !== currentQuestion.name));
    }

    setError("");
  }

  function hasRequiredAnswer(question) {
    const answer = answers[question.name];

    if (question.multiple) {
      return Array.isArray(answer) && answer.length > 0;
    }

    return Boolean(answer || customAnswers[question.name]?.trim());
  }

  function handleNext() {
    if (currentQuestion.required && !hasRequiredAnswer(currentQuestion)) {
      setError("Please select an option or enter your own answer.");
      return;
    }

    setError("");

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((index) => index + 1);
    } else {
      setSubmitted(true);
    }
  }

  function handlePrevious() {
    if (currentIndex > 0) {
      setCurrentIndex((index) => index - 1);
      setError("");
    }
  }

  function handleSkip() {
    setSkipped((previous) => (previous.includes(currentQuestion.name) ? previous : [...previous, currentQuestion.name]));

    setError("");

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((index) => index + 1);
    } else {
      setSubmitted(true);
    }
  }

  function handleReset() {
    setCurrentIndex(0);
    setAnswers({});
    setCustomAnswers({});
    setSkipped([]);
    setError("");
    setSubmitted(false);
  }

  function getAnswerLabel(question) {
    const answer = answers[question.name];
    const customAnswer = customAnswers[question.name];

    if (customAnswer?.trim()) {
      return customAnswer;
    }

    if (Array.isArray(answer)) {
      return answer
        .map((value) => question.choices.find((choice) => choice.value === value)?.label)
        .filter(Boolean)
        .join(", ");
    }

    return question.choices.find((choice) => choice.value === answer)?.label || "Not answered";
  }

  return (
    <main className={styles.demo}>
      <motion.div
        className={styles.card}
        layout
        transition={{
          layout: {
            duration: 0.45,
            ease: [0.22, 1, 0.36, 1],
          },
        }}
      >
        {!submitted ? (
          <>
            <div className={styles.header}>
              <div className={styles.progressInfo}>
                <span>Questionnaire</span>
                <span className={styles.progressCount}>
                  {currentIndex + 1} <span>/</span> {questions.length}
                </span>
              </div>

              <div
                className={styles.progressTrack}
                role='progressbar'
                aria-valuenow={currentIndex + 1}
                aria-valuemin={1}
                aria-valuemax={questions.length}
              >
                <motion.div
                  className={styles.progressBar}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                />
              </div>
            </div>

            <div className={styles.questionArea}>
              <AnimatePresence
                mode='wait'
                initial={false}
              >
                <motion.section
                  key={currentQuestion.name}
                  className={styles.question}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.22, ease: "easeInOut" }}
                >
                  <h2 className={styles.title}>{currentQuestion.title}</h2>

                  <p className={styles.description}>{currentQuestion.description}</p>

                  <div className={styles.choices}>
                    {currentQuestion.choices.map((choice, index) => {
                      const isSelected = currentQuestion.multiple ? Array.isArray(currentAnswer) && currentAnswer.includes(choice.value) : currentAnswer === choice.value;

                      return (
                        <button
                          key={choice.value}
                          type='button'
                          className={`${styles.choice} ${isSelected ? styles.selectedChoice : ""}`}
                          data-type={currentQuestion.multiple ? "checkbox" : "radio"}
                          aria-pressed={isSelected}
                          onClick={() => handleChoice(choice.value)}
                        >
                          <span className={styles.indicator}>
                            {isSelected &&
                              (currentQuestion.multiple ? (
                                <Check
                                  size={13}
                                  strokeWidth={2.5}
                                />
                              ) : (
                                <span className={styles.radioDot} />
                              ))}
                          </span>

                          <span className={styles.choiceContent}>
                            <span className={styles.choiceLabel}>{choice.label}</span>

                            {choice.description && <span className={styles.choiceDescription}>{choice.description}</span>}
                          </span>

                          <span className={styles.shortcut}>{String.fromCharCode(65 + index)}</span>
                        </button>
                      );
                    })}

                    {currentQuestion.input && (
                      <div className={styles.inputGroup}>
                        <label
                          className={styles.inputLabel}
                          htmlFor={`custom-${currentQuestion.name}`}
                        >
                          {currentQuestion.input.label}
                        </label>

                        <input
                          id={`custom-${currentQuestion.name}`}
                          className={styles.input}
                          type='text'
                          value={currentCustomAnswer}
                          placeholder={currentQuestion.input.placeholder}
                          onChange={(event) => handleCustomAnswer(event.target.value)}
                        />
                      </div>
                    )}
                  </div>

                  <AnimatePresence>
                    {error && (
                      <motion.p
                        className={styles.error}
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                      >
                        {error}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </motion.section>
              </AnimatePresence>
            </div>

            <div className={styles.actions}>
              <button
                type='button'
                className={styles.previousButton}
                onClick={handlePrevious}
                disabled={currentIndex === 0}
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <div className={styles.rightActions}>
                <button
                  type='button'
                  className={styles.skipButton}
                  onClick={handleSkip}
                >
                  Skip
                </button>

                <button
                  type='button'
                  className={styles.nextButton}
                  onClick={handleNext}
                >
                  {currentIndex === questions.length - 1 ? "Submit" : "Next"}
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <motion.div
            className={styles.completion}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className={styles.successIcon}>
              <Check
                size={22}
                strokeWidth={2}
              />
            </div>

            <h2 className={styles.completionTitle}>Questionnaire complete!</h2>

            <p className={styles.completionDescription}>Your answers have been saved in this demo.</p>

            <div className={styles.summary}>
              {questions.map((question) => (
                <div
                  className={styles.summaryItem}
                  key={question.name}
                >
                  <span className={styles.summaryLabel}>{question.title}</span>
                  <span className={styles.summaryAnswer}>{skipped.includes(question.name) ? "Skipped" : getAnswerLabel(question)}</span>
                </div>
              ))}
            </div>

            <button
              type='button'
              className={styles.nextButton}
              onClick={handleReset}
            >
              Start again
            </button>
          </motion.div>
        )}
      </motion.div>
    </main>
  );
}
