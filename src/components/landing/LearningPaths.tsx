"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { SectionReveal } from "@/components/ui/SectionReveal";
import { learningPaths } from "@/lib/utils";

export function LearningPaths() {
  const [active, setActive] = useState(learningPaths[0].id);
  const selected = learningPaths.find((p) => p.id === active) ?? learningPaths[0];

  return (
    <section id="paths" className="relative py-28 sm:py-36">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-8">
        <SectionReveal className="mb-14 max-w-2xl">
          <span className="eyebrow">the curriculum</span>
          <h2 className="display-tight mt-4 font-display text-4xl font-semibold text-[var(--color-ink)] sm:text-5xl">
            Four tracks. Pick where you&apos;re headed.
          </h2>
          <p className="prose-mut mt-5 text-lg">
            Each path is a dependency graph, not a playlist. Concepts unlock in the
            order that actually builds understanding.
          </p>
        </SectionReveal>

        <div className="grid gap-6 lg:grid-cols-[380px_1fr] lg:gap-10">
          {/* selector list */}
          <div className="flex flex-col gap-2.5">
            {learningPaths.map((path) => {
              const isActive = path.id === active;
              return (
                <button
                  key={path.id}
                  onClick={() => setActive(path.id)}
                  className={`group relative flex items-center gap-4 rounded-2xl border p-4 text-left transition-colors duration-200 ${
                    isActive
                      ? "border-[var(--color-line-strong)] bg-[var(--color-surface)]"
                      : "border-[var(--color-line)] bg-transparent hover:bg-[var(--color-surface-2)]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="path-active-edge"
                      className="absolute left-0 top-1/2 h-8 w-[3px] -translate-y-1/2 rounded-full"
                      style={{ background: path.color }}
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                    style={{
                      background: `color-mix(in oklab, ${path.color} 16%, transparent)`,
                      color: path.color,
                    }}
                  >
                    <path.icon className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-base font-semibold text-[var(--color-ink)]">
                      {path.title}
                    </span>
                    <span className="mt-0.5 block truncate text-sm text-[var(--color-ink-mut)]">
                      {path.topics.length} concepts
                    </span>
                  </span>
                  <ArrowUpRight
                    className={`h-4 w-4 shrink-0 transition-all duration-200 ${
                      isActive
                        ? "text-[var(--color-ink-soft)] opacity-100"
                        : "text-[var(--color-ink-mut)] opacity-0 group-hover:opacity-100"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* detail panel */}
          <div className="relative min-h-[420px] overflow-hidden rounded-[var(--radius-2xl)] border border-[var(--color-line)] bg-[var(--color-surface)] p-8 sm:p-10">
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full opacity-30 blur-3xl"
              style={{ background: selected.color }}
            />
            <AnimatePresence mode="wait">
              <motion.div
                key={selected.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="relative"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-xl"
                    style={{
                      background: `color-mix(in oklab, ${selected.color} 16%, transparent)`,
                      color: selected.color,
                    }}
                  >
                    <selected.icon className="h-6 w-6" strokeWidth={1.75} />
                  </span>
                  <h3 className="font-display text-2xl font-semibold text-[var(--color-ink)]">
                    {selected.title}
                  </h3>
                </div>

                <p className="prose-mut mt-5 max-w-xl">{selected.description}</p>

                <div className="mt-8">
                  <span className="eyebrow">the sequence</span>
                  <ol className="mt-4 flex flex-wrap gap-2">
                    {selected.topics.map((topic, i) => (
                      <li
                        key={topic}
                        className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-line)] bg-[var(--color-base)] px-3 py-1.5 text-sm text-[var(--color-ink-soft)]"
                      >
                        <span className="font-mono text-xs text-[var(--color-ink-faint)]">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        {topic}
                      </li>
                    ))}
                  </ol>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
