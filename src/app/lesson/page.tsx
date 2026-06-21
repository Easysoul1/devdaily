"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

const sections = [
  {
    id: "problem",
    title: "The Problem",
    content:
      "Imagine you're building a web application. You click a button, data needs to be fetched from a server, the DOM needs updating, and animations need to play — all at once. JavaScript runs on a single thread, so how does it handle all of this without blocking the entire page?\n\nWithout the event loop, every network request, timer, or user interaction would freeze the browser until it completes. This is the fundamental problem the event loop solves.",
  },
  {
    id: "concept",
    title: "The Concept",
    content:
      "The event loop is JavaScript's mechanism for handling asynchronous operations. Think of it like a restaurant: the call stack is the chef cooking one order at a time, the callback queue is the waiting orders, and the event loop is the waiter who checks if the chef is free and brings the next order.\n\nJavaScript executes code line by line (synchronous), but when it encounters an async operation like setTimeout or a fetch call, it delegates that work to the browser's Web APIs, registers a callback, and keeps running. Once the async operation completes, its callback gets queued. The event loop constantly checks if the call stack is empty and moves callbacks from the queue to the stack.",
  },
  {
    id: "internals",
    title: "How It Works Internally",
    content:
      "The event loop follows a specific order:\n\n1. Execute all synchronous code on the call stack.\n2. Process one macrotask from the macrotask queue (setTimeout, setInterval, I/O).\n3. Execute all microtasks in the microtask queue (Promise.then, queueMicrotask, MutationObserver).\n4. If the microtask queue adds more microtasks, keep processing until empty.\n5. Re-render the UI if needed.\n6. Repeat from step 2.\n\nThis is why Promise callbacks execute before setTimeout callbacks — microtasks have higher priority than macrotasks.",
  },
  {
    id: "production",
    title: "In Production",
    content:
      "Companies leverage the event loop for performance-critical applications:\n\n- Netflix uses requestIdleCallback to defer non-urgent analytics, keeping UI responsive.\n- Figma splits heavy computation into microtasks to maintain smooth rendering.\n- Vercel's Next.js uses the event loop to schedule hydration and prefetching intelligently.\n- Slack schedules message processing across microtask boundaries to keep typing responsive.\n\nUnderstanding the event loop helps you write non-blocking code, avoid common performance pitfalls, and build applications that feel instant.",
  },
  {
    id: "mistakes",
    title: "Common Mistakes",
    content:
      "1. Blocking the event loop with synchronous CPU-heavy operations (stuck UI).\n2. Not realizing Promise.then runs before setTimeout.\n3. Assuming setTimeout(fn, 0) runs immediately — it runs after all pending work.\n4. Creating microtask infinite loops that starve the event loop.\n5. Putting too much work in requestAnimationFrame callbacks.\n6. Not understanding that async/await still runs on the event loop — it doesn't create threads.",
  },
  {
    id: "interview",
    title: "Interview Questions",
    content:
      "Q: What is the difference between the call stack and the task queue?\nA: The call stack tracks function execution in LIFO order. The task queue holds callbacks from async operations, which the event loop moves to the call stack when it's empty.\n\nQ: What order will these log? console.log('1'); setTimeout(() => console.log('2'), 0); Promise.resolve().then(() => console.log('3')); console.log('4');\nA: 1, 4, 3, 2. Synchronous logs run first, then microtask (Promise), then macrotask (setTimeout).\n\nQ: What happens when a Promise resolves inside a microtask?\nA: The new .then callback is added to the microtask queue. The event loop will process it before moving to the next macrotask.",
  },
];

const quizQuestions = [
  {
    question: "What is the primary purpose of the event loop?",
    options: [
      "To execute all code in parallel",
      "To manage asynchronous operations on a single thread without blocking",
      "To compile JavaScript into machine code",
      "To handle memory allocation",
    ],
    correct: 1,
  },
  {
    question: "Which queue has higher priority?",
    options: [
      "Macrotask queue",
      "Microtask queue",
      "Both have equal priority",
      "Callback queue",
    ],
    correct: 1,
  },
  {
    question: "What will be logged first? setTimeout(() => log('A'), 0); Promise.resolve().then(() => log('B'));",
    options: [
      "A",
      "B",
      "A then B",
      "It depends on the runtime",
    ],
    correct: 1,
  },
  {
    question: "Which of these is a microtask source?",
    options: [
      "setTimeout",
      "setInterval",
      "Promise.then",
      "DOM events",
    ],
    correct: 2,
  },
  {
    question: "What happens if the microtask queue keeps getting new items?",
    options: [
      "The event loop skips microtasks for that cycle",
      "The macrotask queue is processed first instead",
      "Microtasks are processed until the queue is empty, potentially delaying macrotasks",
      "An error is thrown to prevent infinite loops",
    ],
    correct: 2,
  },
];

export default function LessonPage() {
  const [currentSection, setCurrentSection] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [aiMode, setAiMode] = useState<string | null>(null);

  const isLastSection = currentSection === sections.length - 1;
  const isQuizSection = currentSection === sections.length - 1;

  const handleNext = () => {
    if (currentSection < sections.length - 1) {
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

  const correctCount = quizQuestions.filter(
    (q, i) => quizAnswers[i] === q.correct
  ).length;
  const allAnswered = Object.keys(quizAnswers).length === quizQuestions.length;

  const section = sections[currentSection];

  return (
    <div className="min-h-screen bg-[#F5F5F7]">
      {/* Top progress bar */}
      <div className="fixed top-0 left-0 right-0 z-40 bg-white border-b border-[#E5E5E5]">
        <div className="max-w-4xl mx-auto px-4 sm:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16">
            <Link href="/dashboard" className="flex items-center gap-2 text-sm text-[#737373] hover:text-[#171717] transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back
            </Link>

            <div className="flex items-center gap-2 text-sm">
              <span className="text-[#171717] font-semibold">{currentSection + 1}</span>
              <span className="text-[#737373]">/ {sections.length}</span>
            </div>

            {/* Section dots */}
            <div className="hidden sm:flex items-center gap-1.5">
              {sections.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentSection(i)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    i === currentSection
                      ? "bg-[#171717] w-5"
                      : i < currentSection
                      ? "bg-[#171717]/40"
                      : "bg-[#E5E5E5]"
                  }`}
                />
              ))}
            </div>

            <div className="w-16" />
          </div>
          {/* Thin progress line */}
          <div className="h-0.5 bg-[#E5E5E5]">
            <motion.div
              className="h-full bg-[#171717]"
              initial={{ width: "0%" }}
              animate={{
                width: `${((currentSection + 1) / sections.length) * 100}%`,
              }}
              transition={{ duration: 0.4 }}
            />
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="pt-20 sm:pt-24 pb-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSection}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ type: "spring", stiffness: 150, damping: 20 }}
              className="bg-white rounded-2xl p-8 sm:p-12 shadow-sm border border-[#E5E5E5]"
            >
              {/* Section number */}
              <span className="text-xs font-semibold tracking-widest text-[#737373] uppercase mb-4 block">
                Section {currentSection + 1} of {sections.length}
              </span>

              {/* Section title */}
              <h2 className="text-3xl sm:text-4xl font-bold text-[#171717] mb-8">
                {section.title}
              </h2>

              {/* Content */}
              <div className="space-y-5 text-base sm:text-lg text-[#525252] leading-[1.8]">
                {section.content.split("\n\n").map((para, i) => (
                  <motion.p
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    {para.split("\n").map((line, j) => (
                      <span key={j}>
                        {line}
                        {j < para.split("\n").length - 1 && <br />}
                      </span>
                    ))}
                  </motion.p>
                ))}
              </div>

              {/* Quiz section */}
              {isQuizSection && (
                <div className="mt-10 pt-8 border-t border-[#E5E5E5]">
                  <h3 className="text-xl font-bold text-[#171717] mb-2">
                    Quick Quiz
                  </h3>
                  <p className="text-sm text-[#737373] mb-8">
                    Answer all 5 questions to check your understanding.
                  </p>

                  <div className="space-y-8">
                    {quizQuestions.map((q, qi) => (
                      <div key={qi}>
                        <p className="font-semibold text-[#171717] mb-3">
                          {qi + 1}. {q.question}
                        </p>
                        <div className="space-y-2">
                          {q.options.map((opt, oi) => {
                            const isSelected = quizAnswers[qi] === oi;
                            const isCorrect = q.correct === oi;
                            const showResult = showResults;

                            let bg = "bg-[#F5F5F7] hover:bg-[#EEEEF0] border-transparent";
                            if (showResult && isCorrect) bg = "bg-[#F0FDF4] border-[#16A34A]";
                            else if (showResult && isSelected && !isCorrect) bg = "bg-[#FEF2F2] border-[#DC2626]";
                            else if (isSelected) bg = "bg-[#F5F5F7] border-[#171717]";

                            return (
                              <motion.button
                                key={oi}
                                onClick={() => !showResults && handleQuizAnswer(qi, oi)}
                                className={`w-full text-left p-3.5 rounded-xl border text-sm transition-all ${bg}`}
                                whileHover={{ x: 2 }}
                                whileTap={{ scale: 0.99 }}
                              >
                                <span className="text-[#737373] mr-2">
                                  {String.fromCharCode(65 + oi)}.
                                </span>
                                {opt}
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  {!showResults ? (
                    <motion.button
                      onClick={() => allAnswered && setShowResults(true)}
                      disabled={!allAnswered}
                      className="mt-8 px-8 py-3.5 rounded-xl bg-[#171717] text-white font-semibold text-base disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                      whileHover={allAnswered ? { scale: 1.02 } : {}}
                      whileTap={allAnswered ? { scale: 0.97 } : {}}
                    >
                      Check Answers
                    </motion.button>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-8 p-6 rounded-xl bg-[#F5F5F7]"
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-full bg-[#171717] flex items-center justify-center text-white text-xs font-bold">
                          {correctCount}
                        </div>
                        <div>
                          <span className="font-bold text-[#171717]">
                            {correctCount}/{quizQuestions.length} correct
                          </span>
                          <span className="text-[#737373] text-sm ml-2">
                            +{correctCount * 4} XP
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Summary section */}
                  <div className="mt-10 pt-8 border-t border-[#E5E5E5]">
                    <h3 className="text-xl font-bold text-[#171717] mb-4">
                      One Minute Summary
                    </h3>
                    <div className="p-6 rounded-xl bg-[#F5F5F7] border border-[#E5E5E5]">
                      <p className="text-[#525252] leading-relaxed">
                        The event loop is JavaScript&apos;s way of handling async operations on a single thread. 
                        It continuously checks if the call stack is empty, then moves pending callbacks from 
                        the microtask queue (Promise.then) and macrotask queue (setTimeout) to the stack. 
                        Microtasks always run before macrotasks. Understanding this order is crucial for 
                        writing predictable, non-blocking JavaScript.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8">
            <motion.button
              onClick={handlePrev}
              disabled={currentSection === 0}
              className="px-6 py-3 rounded-xl text-sm font-medium text-[#737373] hover:text-[#171717] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              whileHover={{ x: -2 }}
              whileTap={{ scale: 0.97 }}
            >
              &larr; Previous
            </motion.button>

            {!isLastSection ? (
              <motion.button
                onClick={handleNext}
                className="px-6 py-3 rounded-xl bg-[#171717] text-white font-medium text-sm shadow-sm"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
              >
                Next &rarr;
              </motion.button>
            ) : (
              <motion.button
                onClick={() => setCompleted(true)}
                className="px-6 py-3 rounded-xl bg-[#16A34A] text-white font-semibold text-sm shadow-sm"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
              >
                {completed ? "\u2713 Completed" : "Mark Complete"}
              </motion.button>
            )}
          </div>
        </div>
      </div>

      {/* AI Tutor FABs */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-3">
        <motion.button
          onClick={() => setAiMode(aiMode === "simple" ? null : "simple")}
          className="px-5 py-3 rounded-xl bg-white shadow-lg border border-[#E5E5E5] text-sm font-medium text-[#171717] hover:shadow-xl transition-shadow"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {aiMode === "simple" ? "\u2715 Close" : "Explain Like I'm 12"}
        </motion.button>
        <motion.button
          onClick={() => setAiMode(aiMode === "deep" ? null : "deep")}
          className="px-5 py-3 rounded-xl bg-white shadow-lg border border-[#E5E5E5] text-sm font-medium text-[#171717] hover:shadow-xl transition-shadow"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {aiMode === "deep" ? "\u2715 Close" : "Go Deeper"}
        </motion.button>

        <AnimatePresence>
          {aiMode && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="w-72 p-4 rounded-xl bg-[#171717] text-white text-sm shadow-2xl"
            >
              {aiMode === "simple" ? (
                <p className="leading-relaxed text-[#D4D4D4]">
                  The event loop is like a restaurant with one chef. The chef cooks one order at a time (call stack).
                  When someone needs something that takes time (like toasting bread), the chef puts it on a counter 
                  (Web API) and keeps cooking. When the bread is done, the chef finishes the current dish first, 
                  then serves the toast. The event loop is the waiter checking if the chef is free.
                </p>
              ) : (
                <p className="leading-relaxed text-[#D4D4D4]">
                  The event loop implements a finite state machine with distinct phases: timers, I/O callbacks, 
                  idle/prepare, poll, check (setImmediate), and close callbacks. Between each phase, microtasks 
                  are drained. The V8 engine exposes this through Isolate::RunMicrotasks. The key insight is that 
                  user-visible rendering happens after microtask processing but before the next macrotask, which 
                  is why layout thrashing occurs when you read/write DOM in a loop.
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Completion overlay */}
      <AnimatePresence>
        {completed && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-white rounded-2xl p-8 sm:p-10 max-w-md w-full text-center shadow-2xl"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
            >
              <div className="w-16 h-16 rounded-full bg-[#16A34A] flex items-center justify-center mx-auto mb-6">
                <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-[#171717] mb-2">
                Lesson Complete!
              </h3>
              <p className="text-[#737373] mb-2">
                You earned <span className="font-semibold text-[#171717]">+10 XP</span> for today.
              </p>
              <p className="text-xs text-[#737373] mb-8">
                Streak: 12 days &middot; Come back tomorrow for your next concept.
              </p>
              <div className="flex flex-col gap-3">
                <Link
                  href="/dashboard"
                  className="w-full py-3.5 rounded-xl bg-[#171717] text-white font-semibold shadow-sm"
                >
                  Back to Dashboard
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
