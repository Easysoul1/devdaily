"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Check, Minus } from "lucide-react";
import { SectionReveal } from "@/components/ui/SectionReveal";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";

const problems = [
  "No idea what to learn next, or in what order",
  "Hours of video with almost nothing retained",
  "A bottomless backlog of bookmarked courses",
  "You can use the tool, but can't explain why it works",
];

const solutions = [
  "One concept a day, sequenced so each builds on the last",
  "Five to fifteen minutes — it fits before standup",
  "Paths that respect prerequisites, not random playlists",
  "Every lesson answers the why, not just the what",
];

export function ProblemSolution() {
  const statsRef = useRef<HTMLDivElement>(null);
  const statsInView = useInView(statsRef, { once: true, margin: "-60px" });

  const stats = [
    { value: 9, suffix: " min", label: "median read time" },
    { value: 214, suffix: "", label: "concepts and counting" },
    { value: 4, suffix: "", label: "sequenced paths" },
    { value: 87, suffix: "%", label: "finish their first week" },
  ];

  return (
    <section className="relative overflow-hidden py-28 sm:py-36">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-8">
        <SectionReveal className="mb-16 max-w-2xl">
          <span className="eyebrow">the gap</span>
          <h2 className="display-tight mt-4 font-display text-4xl font-semibold text-[var(--color-ink)] sm:text-5xl">
            Information is everywhere.
            <br />
            <span className="text-[var(--color-ink-mut)]">Direction is the scarce part.</span>
          </h2>
          <p className="prose-mut mt-5 text-lg">
            The problem was never access. It&apos;s knowing which thousand things to
            skip, which one thing matters today, and the order that makes it stick.
          </p>
        </SectionReveal>

        {/* asymmetric split: old way is quieter, devdaily is elevated */}
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">
          <SectionReveal direction="left">
            <div className="h-full rounded-[var(--radius-xl)] border border-[var(--color-line)] bg-[var(--color-surface)]/60 p-8 sm:p-10">
              <span className="eyebrow">the old way</span>
              <h3 className="mt-3 font-display text-xl font-semibold text-[var(--color-ink-soft)]">
                Learning by firehose
              </h3>
              <ul className="mt-7 space-y-4">
                {problems.map((p) => (
                  <li key={p} className="flex items-start gap-3 text-[var(--color-ink-mut)]">
                    <Minus className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-ink-faint)]" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          </SectionReveal>

          <SectionReveal direction="right">
            <div className="ring-grad h-full p-[1px]">
              <div className="h-full rounded-[calc(var(--radius-2xl)-1px)] bg-[var(--color-surface)] p-8 sm:p-10">
                <span className="eyebrow text-[var(--color-signal-lo)]">devdaily</span>
                <h3 className="mt-3 font-display text-xl font-semibold text-[var(--color-ink)]">
                  Learning by drip
                </h3>
                <ul className="mt-7 space-y-4">
                  {solutions.map((s) => (
                    <li key={s} className="flex items-start gap-3 text-[var(--color-ink)]">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[color-mix(in_oklab,var(--color-signal)_18%,transparent)]">
                        <Check className="h-3 w-3 text-[var(--color-signal)]" strokeWidth={3} />
                      </span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </SectionReveal>
        </div>

        <div
          ref={statsRef}
          className="mt-14 grid grid-cols-2 gap-4 border-t border-[var(--color-line)] pt-10 md:grid-cols-4"
        >
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              animate={statsInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="font-display text-3xl font-semibold text-[var(--color-ink)] tnum sm:text-4xl">
                {statsInView ? <AnimatedCounter to={s.value} suffix={s.suffix} /> : `0${s.suffix}`}
              </div>
              <div className="mt-1 text-sm text-[var(--color-ink-mut)]">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
