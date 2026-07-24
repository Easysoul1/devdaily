"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

const steps = [
  {
    number: "01",
    title: "Pick your path",
    description: "Frontend, Backend, DevOps, or System Design. You can switch or run more than one.",
  },
  {
    number: "02",
    title: "One concept lands each morning",
    description: "Sequenced by prerequisite, not by playlist. No skipping ahead to the shiny stuff.",
  },
  {
    number: "03",
    title: "Read for the why",
    description: "The problem it solves, how it works underneath, and where it bites in production.",
  },
  {
    number: "04",
    title: "Prove it with a quiz",
    description: "Five quick questions. No grade — just the recall that makes it stick.",
  },
  {
    number: "05",
    title: "Watch the graph fill in",
    description: "Concepts connect into a mental model you can actually see growing.",
  },
];

export function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="how-it-works" className="relative overflow-hidden py-28 sm:py-36">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-8">
        <div className="mb-16 max-w-2xl">
          <span className="eyebrow">the loop</span>
          <h2 className="display-tight mt-4 font-display text-4xl font-semibold text-[var(--color-ink)] sm:text-5xl">
            The daily rhythm
          </h2>
          <p className="prose-mut mt-5 text-lg">
            Five minutes to read, five to understand. Repeat tomorrow. The compounding
            does the rest.
          </p>
        </div>

        <div ref={ref} className="relative max-w-2xl">
          {/* draw-on vertical line */}
          <motion.div
            className="absolute bottom-3 left-[23px] top-3 w-px origin-top bg-gradient-to-b from-[var(--color-signal)] via-[var(--color-line-strong)] to-transparent"
            initial={{ scaleY: 0 }}
            animate={isInView ? { scaleY: 1 } : { scaleY: 0 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          />

          <div className="space-y-9">
            {steps.map((step, i) => (
              <motion.div
                key={step.number}
                className="relative flex items-start gap-6"
                initial={{ opacity: 0, x: -16 }}
                animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -16 }}
                transition={{ delay: 0.15 + i * 0.12, type: "spring", stiffness: 110, damping: 20 }}
              >
                <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[var(--color-line)] bg-[var(--color-surface)] font-mono text-sm font-semibold text-[var(--color-signal)]">
                  {step.number}
                </div>
                <div className="pt-1.5">
                  <h3 className="font-display text-lg font-semibold text-[var(--color-ink)]">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 max-w-md text-[15px] leading-relaxed text-[var(--color-ink-mut)]">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
