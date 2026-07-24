"use client";

import { useState, useEffect, useCallback, useRef, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Loader2,
  ArrowLeft,
  ArrowRight,
  Check,
  Sparkles,
  X,
  Send,
  MessagesSquare,
} from "lucide-react";
import { completeLesson } from "@/server/actions/progress";
import { pathHex } from "@/lib/theme";

function LessonLoader() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[var(--color-base)]">
      <Loader2 className="h-7 w-7 animate-spin text-[var(--color-signal)]" />
    </div>
  );
}

export default function LessonPageWrapper() {
  return (
    <Suspense fallback={<LessonLoader />}>
      <LessonPage />
    </Suspense>
  );
}

interface LessonData {
  id: string;
  conceptId: string;
  order: number;
  content: {
    problem: string;
    concept: string;
    internals: string;
    production: string;
    mistakes: string;
    interview: string;
    summary: string;
  };
  quiz: {
    question: string;
    options: string[];
    correct: number;
  }[];
  concept: {
    id: string;
    title: string;
    slug: string;
    path: { id: string; title: string; slug: string };
  };
  progress: { completed: boolean; quizScore: number | null; quizTotal: number | null } | null;
}

const sectionMap: { id: string; title: string }[] = [
  { id: "problem", title: "The problem" },
  { id: "concept", title: "The concept" },
  { id: "internals", title: "How it works internally" },
  { id: "production", title: "In production" },
  { id: "mistakes", title: "Common mistakes" },
  { id: "interview", title: "Interview perspective" },
];

function LessonPage() {
  const searchParams = useSearchParams();
  const lessonIdParam = searchParams.get("id");

  const [lesson, setLesson] = useState<LessonData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentSection, setCurrentSection] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [completionResult, setCompletionResult] = useState<{
    xpEarned: number;
    quizScore: number;
    quizTotal: number;
    currentStreak: number;
  } | null>(null);

  const [aiMode, setAiMode] = useState<string | null>(null);
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const aiInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const url = lessonIdParam ? `/api/lesson?id=${lessonIdParam}` : "/api/lesson";
    fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error("Lesson not found");
        return r.json();
      })
      .then((data: LessonData) => {
        setLesson(data);
        if (data.progress?.completed) setCompleted(true);
        setLoading(false);
      })
      .catch(() => {
        setError("Lesson not available. Please select a concept from your dashboard.");
        setLoading(false);
      });
  }, [lessonIdParam]);

  const isLastSection = currentSection === sectionMap.length - 1;
  const currentContent = lesson?.content as Record<string, string> | undefined;

  const handleNext = () => {
    if (currentSection < sectionMap.length - 1) {
      setCurrentSection((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrev = () => {
    if (currentSection > 0) {
      setCurrentSection((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleQuizAnswer = (questionIdx: number, optionIdx: number) => {
    setQuizAnswers((prev) => ({ ...prev, [questionIdx]: optionIdx }));
  };

  const correctCount = lesson
    ? lesson.quiz.filter((q, i) => quizAnswers[i] === q.correct).length
    : 0;
  const allAnswered = lesson && Object.keys(quizAnswers).length === lesson.quiz.length;

  const handleComplete = useCallback(async () => {
    if (!lesson || submitting) return;
    setSubmitting(true);

    const form = new FormData();
    form.set("lessonId", lesson.id);
    if (allAnswered) {
      form.set("quizAnswers", JSON.stringify(quizAnswers));
    }

    const result = await completeLesson(form);
    setSubmitting(false);

    if (result.error) {
      if (result.error === "Lesson already completed") {
        setCompleted(true);
        return;
      }
      return;
    }

    if (result.success) {
      setCompleted(true);
      setShowResults(true);
      setCompletionResult({
        xpEarned: result.xpEarned || 0,
        quizScore: result.quizScore || 0,
        quizTotal: result.quizTotal || 0,
        currentStreak: result.currentStreak || 0,
      });
    }
  }, [lesson, submitting, allAnswered, quizAnswers]);

  const handleAskAI = useCallback(async () => {
    if (!lesson || !aiQuestion.trim() || aiLoading) return;

    setAiLoading(true);
    setAiResponse("");

    try {
      const res = await fetch("/api/ai/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: lesson.id,
          question: aiQuestion,
          mode: aiMode,
        }),
      });

      if (!res.ok) {
        setAiResponse("The AI tutor is unavailable right now. Please try again.");
        setAiLoading(false);
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) {
        setAiResponse("Couldn't read the response. Please try again.");
        setAiLoading(false);
        return;
      }

      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        setAiResponse((prev) => prev + decoder.decode(value, { stream: true }));
      }
    } catch {
      setAiResponse("The AI tutor hit an error. Please try again.");
    }

    setAiLoading(false);
  }, [lesson, aiQuestion, aiMode, aiLoading]);

  const openAITutor = (mode: string) => {
    setAiMode(aiMode === mode ? null : mode);
    setAiResponse("");
    setAiQuestion("");
    setTimeout(() => aiInputRef.current?.focus(), 100);
  };

  const section = sectionMap[currentSection];
  const accent = pathHex(lesson?.concept.path.slug ?? lesson?.concept.path.title);

  if (loading) return <LessonLoader />;

  if (error || !lesson) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[var(--color-base)] px-4">
        <div className="text-center">
          <p className="mb-5 text-sm text-[var(--color-ink-mut)]">{error || "Lesson not found."}</p>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-signal)] px-6 py-3 text-sm font-semibold text-[var(--color-signal-ink)]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2} />
            Back to dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[var(--color-base)]">
      {/* ── Top bar with progress ── */}
      <div className="fixed inset-x-0 top-0 z-[var(--z-header)] border-b border-[var(--color-line)] bg-[color-mix(in_oklab,var(--color-base)_82%,transparent)] backdrop-blur-xl">
        <div className="mx-auto max-w-3xl px-4 sm:px-8">
          <div className="flex h-14 items-center justify-between gap-3 sm:h-16">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 text-sm text-[var(--color-ink-mut)] transition-colors hover:text-[var(--color-ink)]"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
              <span className="hidden sm:inline">Back</span>
            </Link>

            <div className="hidden min-w-0 items-center gap-2.5 sm:flex">
              <span
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium"
                style={{ color: accent }}
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} />
                {lesson.concept.path.title}
              </span>
              <span className="text-[var(--color-line-strong)]">/</span>
              <span className="truncate text-xs text-[var(--color-ink-mut)]">
                {lesson.concept.title}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="hidden items-center gap-1.5 sm:flex">
                {sectionMap.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentSection(i)}
                    aria-label={`Go to section ${i + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === currentSection
                        ? "w-5 bg-[var(--color-signal)]"
                        : i < currentSection
                        ? "w-1.5 bg-[var(--color-signal-lo)]"
                        : "w-1.5 bg-[var(--color-line-strong)]"
                    }`}
                  />
                ))}
              </div>
              <span className="tnum text-sm text-[var(--color-ink-mut)]">
                <span className="font-semibold text-[var(--color-ink)]">{currentSection + 1}</span>
                {" / "}
                {sectionMap.length}
              </span>
            </div>
          </div>
        </div>
        <div className="h-0.5 bg-[var(--color-line)]">
          <motion.div
            className="h-full bg-[var(--color-signal)]"
            initial={{ width: "0%" }}
            animate={{ width: `${((currentSection + 1) / sectionMap.length) * 100}%` }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>
      <div className="pb-24 pt-20 sm:pt-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSection}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ type: "spring", stiffness: 160, damping: 22 }}
              className="rounded-[var(--radius-2xl)] border border-[var(--color-line)] bg-[var(--color-surface)] p-7 sm:p-11"
            >
              <span className="eyebrow" style={{ color: accent }}>
                {`section ${currentSection + 1}`}
              </span>
              <h1 className="display-tight mt-3 font-display text-3xl font-semibold text-[var(--color-ink)] sm:text-4xl">
                {section.title}
              </h1>

              {currentContent && (
                <div className="mt-8 max-w-[65ch] space-y-5 text-[15px] leading-[1.8] text-[var(--color-ink-soft)] sm:text-base">
                  {(currentContent[section.id] || "").split("\n\n").map((para, i) => (
                    <motion.p
                      key={i}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.08 }}
                    >
                      {para}
                    </motion.p>
                  ))}
                </div>
              )}

              {isLastSection && (
                <div className="mt-10 border-t border-[var(--color-line)] pt-8">
                  <h2 className="font-display text-xl font-semibold tracking-tight text-[var(--color-ink)]">
                    Quick quiz
                  </h2>
                  <p className="mt-1.5 text-sm text-[var(--color-ink-mut)]">
                    Answer all five to lock in what you just read.
                  </p>

                  <div className="mt-7 space-y-8">
                    {lesson.quiz.map((q, qi) => (
                      <div key={qi}>
                        <p className="mb-3 font-medium text-[var(--color-ink)]">
                          <span className="tnum mr-1.5 text-[var(--color-ink-mut)]">{qi + 1}.</span>
                          {q.question}
                        </p>
                        <div className="space-y-2">
                          {q.options.map((opt, oi) => {
                            const isSelected = quizAnswers[qi] === oi;
                            const isCorrect = q.correct === oi;
                            const showResultState = showResults || completed;

                            let cls =
                              "border-[var(--color-line)] bg-[var(--color-surface-2)] hover:border-[var(--color-line-strong)]";
                            if (showResultState && isCorrect)
                              cls =
                                "border-[color-mix(in_oklab,var(--color-ok)_50%,transparent)] bg-[color-mix(in_oklab,var(--color-ok)_12%,transparent)]";
                            else if (showResultState && isSelected && !isCorrect)
                              cls =
                                "border-[color-mix(in_oklab,var(--color-bad)_50%,transparent)] bg-[color-mix(in_oklab,var(--color-bad)_12%,transparent)]";
                            else if (isSelected)
                              cls =
                                "border-[color-mix(in_oklab,var(--color-signal)_45%,transparent)] bg-[color-mix(in_oklab,var(--color-signal)_10%,transparent)]";

                            return (
                              <motion.button
                                key={oi}
                                onClick={() => !showResultState && handleQuizAnswer(qi, oi)}
                                className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition-colors ${cls}`}
                                whileHover={!showResultState ? { x: 2 } : undefined}
                                whileTap={!showResultState ? { scale: 0.99 } : undefined}
                              >
                                <span className="tnum shrink-0 font-mono text-xs text-[var(--color-ink-faint)]">
                                  {String.fromCharCode(65 + oi)}
                                </span>
                                <span
                                  className={
                                    isSelected ? "text-[var(--color-ink)]" : "text-[var(--color-ink-soft)]"
                                  }
                                >
                                  {opt}
                                </span>
                                {showResultState && isCorrect && (
                                  <Check className="ml-auto h-4 w-4 shrink-0 text-[var(--color-ok)]" strokeWidth={2.5} />
                                )}
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  {!showResults && !completed ? (
                    <motion.button
                      onClick={() => setShowResults(true)}
                      disabled={!allAnswered}
                      className="mt-8 rounded-xl bg-[var(--color-signal)] px-7 py-3 text-sm font-semibold text-[var(--color-signal-ink)] shadow-[var(--shadow-signal)] disabled:cursor-not-allowed disabled:opacity-40"
                      whileHover={allAnswered ? { y: -1 } : undefined}
                      whileTap={allAnswered ? { scale: 0.975 } : undefined}
                    >
                      Check answers
                    </motion.button>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-8 flex items-center gap-3 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface-2)] p-5"
                    >
                      <span className="tnum flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-signal)] font-mono text-sm font-bold text-[var(--color-signal-ink)]">
                        {correctCount}
                      </span>
                      <div>
                        <div className="tnum font-semibold text-[var(--color-ink)]">
                          {correctCount}/{lesson.quiz.length} correct
                        </div>
                        <div className="tnum text-sm text-[var(--color-ink-mut)]">
                          +{correctCount * 4} XP from the quiz
                        </div>
                      </div>
                    </motion.div>
                  )}

                  <div className="mt-10 border-t border-[var(--color-line)] pt-8">
                    <h2 className="mb-4 font-display text-xl font-semibold tracking-tight text-[var(--color-ink)]">
                      One-minute summary
                    </h2>
                    <div className="rounded-xl border border-[color-mix(in_oklab,var(--color-signal)_22%,transparent)] bg-[color-mix(in_oklab,var(--color-signal)_7%,transparent)] p-6">
                      <p className="leading-relaxed text-[var(--color-ink-soft)]">
                        {currentContent?.summary || "No summary available."}
                      </p>
                    </div>
                  </div>

                  {/* Community explanations */}
                  <div className="mt-10 border-t border-[var(--color-line)] pt-8">
                    <h2 className="mb-4 font-display text-xl font-semibold tracking-tight text-[var(--color-ink)]">
                      Community explanations
                    </h2>
                    <textarea
                      placeholder="Explain this concept in your own words…"
                      className="min-h-[100px] w-full resize-none rounded-xl border border-[var(--color-line)] bg-[var(--color-surface-2)] p-4 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-faint)] focus:border-[color-mix(in_oklab,var(--color-signal)_45%,transparent)] focus:outline-none"
                    />
                    <div className="mt-3 flex items-center justify-end gap-3">
                      <span className="text-xs text-[var(--color-ink-faint)]">Help the next reader</span>
                      <button className="rounded-xl border border-[var(--color-line-strong)] bg-[var(--color-surface-2)] px-4 py-2 text-sm font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-signal)]">
                        Post explanation
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* ── Section nav ── */}
          <div className="mt-8 flex items-center justify-between">
            <motion.button
              onClick={handlePrev}
              disabled={currentSection === 0}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium text-[var(--color-ink-mut)] transition-colors hover:text-[var(--color-ink)] disabled:cursor-not-allowed disabled:opacity-30"
              whileHover={currentSection !== 0 ? { x: -2 } : undefined}
              whileTap={currentSection !== 0 ? { scale: 0.97 } : undefined}
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
              Previous
            </motion.button>

            {!isLastSection ? (
              <motion.button
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-signal)] px-6 py-3 text-sm font-semibold text-[var(--color-signal-ink)] shadow-[var(--shadow-signal)]"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.975 }}
              >
                Next
                <ArrowRight className="h-4 w-4" strokeWidth={2} />
              </motion.button>
            ) : (
              <motion.button
                onClick={handleComplete}
                disabled={completed || submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-signal)] px-6 py-3 text-sm font-semibold text-[var(--color-signal-ink)] shadow-[var(--shadow-signal)] disabled:cursor-not-allowed disabled:opacity-50"
                whileHover={!completed && !submitting ? { y: -1 } : undefined}
                whileTap={!completed && !submitting ? { scale: 0.975 } : undefined}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Saving
                  </>
                ) : completed ? (
                  <>
                    <Check className="h-4 w-4" strokeWidth={2.5} /> Completed
                  </>
                ) : (
                  "Mark complete"
                )}
              </motion.button>
            )}
          </div>
        </div>
      </div>
      {/* ── AI tutor dock ── */}
      <div className="fixed bottom-5 right-5 z-[var(--z-sticky)] flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-6">
        {!aiMode && (
          <>
            <motion.button
              onClick={() => openAITutor("simple")}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--color-line-strong)] bg-[var(--color-surface)] px-4 py-2.5 text-sm font-medium text-[var(--color-ink-soft)] shadow-[var(--shadow-lift)] transition-colors hover:border-[var(--color-signal)] hover:text-[var(--color-ink)]"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
            >
              <Sparkles className="h-4 w-4 text-[var(--color-signal)]" strokeWidth={1.75} />
              Explain simply
            </motion.button>
            <motion.button
              onClick={() => openAITutor("deep")}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--color-line-strong)] bg-[var(--color-surface)] px-4 py-2.5 text-sm font-medium text-[var(--color-ink-soft)] shadow-[var(--shadow-lift)] transition-colors hover:border-[var(--color-signal)] hover:text-[var(--color-ink)]"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
            >
              <ArrowRight className="h-4 w-4 text-[var(--color-signal)]" strokeWidth={1.75} />
              Go deep
            </motion.button>
            <motion.button
              onClick={() =>
                window.open(
                  `/api/ai/debate?topic=${encodeURIComponent(lesson?.concept?.title || "")}`,
                  "_blank"
                )
              }
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--color-line-strong)] bg-[var(--color-surface)] px-4 py-2.5 text-sm font-medium text-[var(--color-ink-soft)] shadow-[var(--shadow-lift)] transition-colors hover:border-[var(--color-signal)] hover:text-[var(--color-ink)]"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
            >
              <MessagesSquare className="h-4 w-4 text-[var(--color-signal)]" strokeWidth={1.75} />
              Debate mode
            </motion.button>
          </>
        )}

        <AnimatePresence>
          {aiMode && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 280, damping: 26 }}
              className="glass w-[min(20rem,calc(100vw-2.5rem))] rounded-[var(--radius-xl)] p-4 shadow-[var(--shadow-lift)]"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="eyebrow">
                  AI tutor · {aiMode === "simple" ? "simple" : "deep"}
                </span>
                <button
                  onClick={() => {
                    setAiMode(null);
                    setAiResponse("");
                    setAiQuestion("");
                  }}
                  aria-label="Close tutor"
                  className="text-[var(--color-ink-mut)] transition-colors hover:text-[var(--color-ink)]"
                >
                  <X className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>

              {aiResponse && (
                <div className="mb-3 max-h-40 overflow-y-auto rounded-lg border border-[var(--color-line)] bg-[var(--color-base)] p-3 text-sm leading-relaxed text-[var(--color-ink-soft)]">
                  {aiResponse}
                </div>
              )}

              <div className="flex gap-2">
                <input
                  ref={aiInputRef}
                  type="text"
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAskAI();
                  }}
                  placeholder="Ask about this concept…"
                  className="flex-1 rounded-lg border border-[var(--color-line)] bg-[var(--color-base)] px-3 py-2 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-faint)] focus:border-[color-mix(in_oklab,var(--color-signal)_45%,transparent)] focus:outline-none"
                />
                <button
                  onClick={handleAskAI}
                  disabled={aiLoading || !aiQuestion.trim()}
                  aria-label="Ask the tutor"
                  className="flex items-center justify-center rounded-lg bg-[var(--color-signal)] px-3 py-2 text-[var(--color-signal-ink)] disabled:opacity-50"
                >
                  {aiLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" strokeWidth={2} />
                  )}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Completion modal ── */}
      <AnimatePresence>
        {completed && showResults && (
          <motion.div
            className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="ring-grad w-full max-w-md overflow-hidden p-[1px]"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
            >
              <div className="dotgrid rounded-[calc(var(--radius-2xl)-1px)] bg-[var(--color-surface)] p-8 text-center sm:p-10">
                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-signal)] shadow-[var(--shadow-signal)]">
                  <Check className="h-8 w-8 text-[var(--color-signal-ink)]" strokeWidth={2.5} />
                </div>
                <h2 className="font-display text-2xl font-semibold tracking-tight text-[var(--color-ink)]">
                  Concept locked in
                </h2>
                <p className="mt-2 text-[var(--color-ink-mut)]">
                  You earned{" "}
                  <span className="font-semibold text-[var(--color-signal-hi)]">
                    +{completionResult?.xpEarned || 10} XP
                  </span>{" "}
                  today.
                </p>
                {completionResult && (
                  <p className="tnum mt-1 text-xs text-[var(--color-ink-faint)]">
                    {completionResult.quizScore}/{completionResult.quizTotal} quiz correct ·{" "}
                    {completionResult.currentStreak} day streak
                  </p>
                )}
                <Link
                  href="/dashboard"
                  className="mt-8 block w-full rounded-xl bg-[var(--color-signal)] py-3.5 font-semibold text-[var(--color-signal-ink)] shadow-[var(--shadow-signal)]"
                >
                  Back to dashboard
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}