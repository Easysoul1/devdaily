"use client";

import { useState, useEffect, useCallback, useRef, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { completeLesson } from "@/server/actions/progress";

export default function LessonPageWrapper() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#08090e] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#6366F1] animate-spin" />
      </div>
    }>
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
  { id: "problem", title: "The Problem" },
  { id: "concept", title: "The Concept" },
  { id: "internals", title: "How It Works Internally" },
  { id: "production", title: "In Production" },
  { id: "mistakes", title: "Common Mistakes" },
  { id: "interview", title: "Interview Perspective" },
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
        setAiResponse("Sorry, the AI tutor is currently unavailable.");
        setAiLoading(false);
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) {
        setAiResponse("Sorry, unable to read response.");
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
      setAiResponse("Sorry, the AI tutor encountered an error.");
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

  if (loading) {
    return (
      <div className="min-h-screen bg-[#08090e] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#6366F1] animate-spin" />
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="min-h-screen bg-[#08090e] flex items-center justify-center">
        <div className="text-center">
          <p className="text-[#64748b] mb-4">{error || "Lesson not found"}</p>
          <Link
            href="/dashboard"
            className="px-6 py-3 rounded-xl bg-[#6366F1] text-white font-semibold text-sm"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#08090e]">
      <div className="fixed top-0 left-0 right-0 z-40 bg-[#0f1117]/90 backdrop-blur-md border-b border-[#1e2030]">
        <div className="max-w-4xl mx-auto px-4 sm:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16">
            <Link href="/dashboard" className="flex items-center gap-2 text-sm text-[#64748b] hover:text-[#e2e8f0] transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back
            </Link>

            <div className="hidden sm:flex items-center gap-3">
              <span className="text-xs text-[#64748b] font-medium">{lesson.concept.path.title} Path</span>
              <span className="text-[#1e2030]">|</span>
              <span className="text-xs text-[#64748b]">{lesson.concept.title}</span>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <span className="text-[#e2e8f0] font-semibold">{currentSection + 1}</span>
              <span className="text-[#64748b]">/ {sectionMap.length}</span>
            </div>

            <div className="hidden sm:flex items-center gap-1.5">
              {sectionMap.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentSection(i)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    i === currentSection
                      ? "bg-[#6366F1] w-5"
                      : i < currentSection
                      ? "bg-[#6366F1]/40"
                      : "bg-[#1e2030]"
                  }`}
                />
              ))}
            </div>

            <div className="w-16" />
          </div>
          <div className="h-0.5 bg-[#1e2030]">
            <motion.div
              className="h-full bg-gradient-to-r from-[#6366F1] to-[#818cf8]"
              initial={{ width: "0%" }}
              animate={{ width: `${((currentSection + 1) / sectionMap.length) * 100}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
        </div>
      </div>

      <div className="pt-20 sm:pt-24 pb-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSection}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ type: "spring", stiffness: 150, damping: 20 }}
              className="bg-[#11131a] rounded-2xl p-8 sm:p-12 border border-[#1e2030]"
            >
              <span className="text-xs font-semibold tracking-widest text-[#6366F1] uppercase mb-4 block">
                {section.title}
              </span>

              <h2 className="text-3xl sm:text-4xl font-bold text-[#f1f5f9] mb-8 tracking-tight">
                {section.title}
              </h2>

              {currentContent && (
                <div className="space-y-5 text-base sm:text-lg text-[#94a3b8] leading-[1.8]">
                  {(currentContent[section.id] || "").split("\n\n").map((para, i) => (
                    <motion.p
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                    >
                      {para}
                    </motion.p>
                  ))}
                </div>
              )}

              {isLastSection && (
                <div className="mt-10 pt-8 border-t border-[#1e2030]">
                  <h3 className="text-xl font-bold text-[#f1f5f9] mb-2 tracking-tight">
                    Quick Quiz
                  </h3>
                  <p className="text-sm text-[#64748b] mb-8">
                    Answer all 5 questions to check your understanding.
                  </p>

                  <div className="space-y-8">
                    {lesson.quiz.map((q, qi) => (
                      <div key={qi}>
                        <p className="font-semibold text-[#e2e8f0] mb-3">
                          {qi + 1}. {q.question}
                        </p>
                        <div className="space-y-2">
                          {q.options.map((opt, oi) => {
                            const isSelected = quizAnswers[qi] === oi;
                            const isCorrect = q.correct === oi;
                            const showResultState = showResults || completed;

                            let borderStyle = "border-[#1e2030]";
                            let bgStyle = "bg-[#161a25] hover:bg-[#1a1f2e]";
                            if (showResultState && isCorrect) { borderStyle = "border-[#22c55e]"; bgStyle = "bg-[#22c55e]/10"; }
                            else if (showResultState && isSelected && !isCorrect) { borderStyle = "border-[#ef4444]"; bgStyle = "bg-[#ef4444]/10"; }
                            else if (isSelected) { borderStyle = "border-[#6366F1]"; bgStyle = "bg-[#6366F1]/10"; }

                            return (
                              <motion.button
                                key={oi}
                                onClick={() => !showResultState && handleQuizAnswer(qi, oi)}
                                className={`w-full text-left p-3.5 rounded-xl border text-sm transition-all ${borderStyle} ${bgStyle}`}
                                whileHover={{ x: 2 }}
                                whileTap={{ scale: 0.99 }}
                              >
                                <span className="text-[#475569] mr-2">
                                  {String.fromCharCode(65 + oi)}.
                                </span>
                                <span className={isSelected ? "text-[#e2e8f0]" : "text-[#94a3b8]"}>
                                  {opt}
                                </span>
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
                      className="mt-8 px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#818cf8] text-white font-semibold text-base disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/30"
                      whileHover={allAnswered ? { scale: 1.02 } : {}}
                      whileTap={allAnswered ? { scale: 0.97 } : {}}
                    >
                      Check Answers
                    </motion.button>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-8 p-6 rounded-xl bg-[#161a25] border border-[#1e2030]"
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#6366F1] to-[#818cf8] flex items-center justify-center text-white text-xs font-bold shadow-lg shadow-indigo-500/20">
                          {correctCount}
                        </div>
                        <div>
                          <span className="font-bold text-[#f1f5f9]">
                            {correctCount}/{lesson.quiz.length} correct
                          </span>
                          <span className="text-[#64748b] text-sm ml-2">
                            +{correctCount * 4} XP
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  <div className="mt-10 pt-8 border-t border-[#1e2030]">
                    <h3 className="text-xl font-bold text-[#f1f5f9] mb-4 tracking-tight">
                      One Minute Summary
                    </h3>
                    <div className="p-6 rounded-xl bg-[#161a25] border border-[#1e2030]">
                      <p className="text-[#94a3b8] leading-relaxed">
                        {currentContent?.summary || "No summary available."}
                      </p>
                    </div>
                  </div>

                  {/* Community Explanations */}
                  <div className="mt-10 pt-8 border-t border-[#1e2030]">
                    <h3 className="text-xl font-bold text-[#f1f5f9] mb-4 tracking-tight">
                      Community Explanations
                    </h3>
                    <div x-data="{ showForm: false }">
                      <textarea
                        placeholder="Write your own explanation of this concept..."
                        className="w-full p-4 rounded-xl bg-[#161a25] border border-[#1e2030] text-sm text-[#e2e8f0] placeholder-[#475569] focus:outline-none focus:border-[#6366F1]/50 min-h-[100px] resize-none"
                      />
                      <div className="flex items-center justify-end mt-3 gap-3">
                        <span className="text-xs text-[#475569]">Help others understand</span>
                        <button className="px-4 py-2 rounded-xl bg-[#6366F1] text-white text-sm font-medium hover:bg-[#4f46e5] transition-colors">
                          Post Explanation
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center justify-between mt-8">
            <motion.button
              onClick={handlePrev}
              disabled={currentSection === 0}
              className="px-6 py-3 rounded-xl text-sm font-medium text-[#64748b] hover:text-[#e2e8f0] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              whileHover={{ x: -2 }}
              whileTap={{ scale: 0.97 }}
            >
              &larr; Previous
            </motion.button>

            {!isLastSection ? (
              <motion.button
                onClick={handleNext}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#818cf8] text-white font-medium text-sm shadow-lg shadow-indigo-500/30"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
              >
                Next &rarr;
              </motion.button>
            ) : (
              <motion.button
                onClick={handleComplete}
                disabled={completed || submitting}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#22c55e] to-[#4ade80] text-white font-semibold text-sm shadow-lg shadow-green-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
              >
                {submitting ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
                ) : completed ? (
                  "\u2713 Completed"
                ) : (
                  "Mark Complete"
                )}
              </motion.button>
            )}
          </div>
        </div>
      </div>

      {/* AI Tutor */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-30">
        {!aiMode && (
          <>
            <motion.button
              onClick={() => openAITutor("simple")}
              className="px-5 py-3 rounded-xl bg-[#11131a] shadow-lg border border-[#1e2030] text-sm font-medium text-[#e2e8f0] hover:border-[#6366F1]/30 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Explain Like I&apos;m 12
            </motion.button>
            <motion.button
              onClick={() => openAITutor("deep")}
              className="px-5 py-3 rounded-xl bg-[#11131a] shadow-lg border border-[#1e2030] text-sm font-medium text-[#e2e8f0] hover:border-[#6366F1]/30 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Go Deeper
            </motion.button>
            <motion.button
              onClick={() => window.open(`/api/ai/debate?topic=${encodeURIComponent(lesson?.concept?.title || "")}`, "_blank")}
              className="px-5 py-3 rounded-xl bg-[#11131a] shadow-lg border border-[#1e2030] text-sm font-medium text-[#e2e8f0] hover:border-[#6366F1]/30 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Debate Mode
            </motion.button>
          </>
        )}

        <AnimatePresence>
          {aiMode && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="w-80 p-4 rounded-xl bg-[#161a25] border border-[#1e2030] shadow-2xl"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-[#6366F1] uppercase tracking-wider">
                  AI Tutor — {aiMode === "simple" ? "Simple" : "Deep"}
                </span>
                <button
                  onClick={() => { setAiMode(null); setAiResponse(""); setAiQuestion(""); }}
                  className="text-[#64748b] hover:text-[#e2e8f0] transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {aiResponse && (
                <div className="mb-3 p-3 rounded-lg bg-[#11131a] text-sm text-[#94a3b8] leading-relaxed max-h-40 overflow-y-auto">
                  {aiResponse}
                </div>
              )}

              <div className="flex gap-2">
                <input
                  ref={aiInputRef}
                  type="text"
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") handleAskAI(); }}
                  placeholder="Ask about this concept..."
                  className="flex-1 px-3 py-2 rounded-lg bg-[#11131a] border border-[#1e2030] text-sm text-[#e2e8f0] placeholder-[#475569] focus:outline-none focus:border-[#6366F1]/50"
                />
                <button
                  onClick={handleAskAI}
                  disabled={aiLoading || !aiQuestion.trim()}
                  className="px-3 py-2 rounded-lg bg-[#6366F1] text-white text-sm font-medium disabled:opacity-50"
                >
                  {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Ask"}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {completed && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-[#11131a] rounded-2xl p-8 sm:p-10 max-w-md w-full text-center border border-[#1e2030] shadow-2xl"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
            >
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#22c55e] to-[#4ade80] flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/30">
                <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-[#f1f5f9] mb-2">Lesson Complete!</h3>
              <p className="text-[#64748b] mb-2">
                You earned <span className="font-semibold text-[#818cf8]">+{completionResult?.xpEarned || 10} XP</span> for today.
              </p>
              {completionResult && (
                <p className="text-xs text-[#475569] mb-8">
                  {completionResult.quizScore}/{completionResult.quizTotal} quiz correct &middot; Streak: {completionResult.currentStreak} days
                </p>
              )}
              <Link
                href="/dashboard"
                className="block w-full py-3.5 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#818cf8] text-white font-semibold shadow-lg shadow-indigo-500/30"
              >
                Back to Dashboard
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
