"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import {
  Flame,
  Zap,
  Sparkles,
  Share2,
  MessageSquareText,
  Trophy,
  FileText,
  Gauge,
} from "lucide-react";
import { SectionReveal } from "@/components/ui/SectionReveal";
import { SpotlightCard } from "@/components/ui/primitives";

const features = [
  {
    title: "Daily streaks",
    description:
      "Consistency is the whole trick. Miss a day and you feel it — that's the point. 7, 30, 100 and counting.",
    icon: Flame,
    span: "sm:col-span-2",
  },
  {
    title: "XP and ranks",
    description: "Every lesson and quiz earns XP. Climb from Beginner to Master, per path.",
    icon: Zap,
    span: "",
  },
  {
    title: "Knowledge graph",
    description: "A live map of what you know and what unlocks next.",
    icon: Share2,
    span: "",
  },
  {
    title: "AI tutor, at your level",
    description:
      "Stuck on a concept? Ask for a plain-English analogy or a deep technical dive — same tutor, two depths, streamed in real time.",
    icon: MessageSquareText,
    span: "sm:col-span-2",
    feature: true,
  },
  {
    title: "Interview-ready",
    description: "Real questions and scenarios attached to every concept.",
    icon: FileText,
    span: "",
  },
  {
    title: "Achievements",
    description: "Milestones that mark the road — first lesson, first week, first finished path.",
    icon: Trophy,
    span: "",
  },
  {
    title: "Spaced review",
    description: "Concepts resurface right before you'd forget them.",
    icon: Gauge,
    span: "",
  },
  {
    title: "Trending, distilled",
    description: "What the industry is talking about, summarized into a teachable concept.",
    icon: Sparkles,
    span: "",
  },
];

export function Features() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section id="features" className="relative py-28 sm:py-36">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-8">
        <SectionReveal className="mb-14 max-w-2xl">
          <span className="eyebrow">what&apos;s inside</span>
          <h2 className="display-tight mt-4 font-display text-4xl font-semibold text-[var(--color-ink)] sm:text-5xl">
            Built to keep you coming back
          </h2>
          <p className="prose-mut mt-5 text-lg">
            Gamification that reinforces recall, an AI tutor that meets you where you
            are, and tools that make progress visible.
          </p>
        </SectionReveal>

        <motion.div
          ref={ref}
          className="grid grid-cols-1 gap-4 sm:grid-cols-3"
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          variants={{ visible: { transition: { staggerChildren: 0.06 } } }}
        >
          {features.map((f) => (
            <motion.div
              key={f.title}
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { type: "spring", stiffness: 110, damping: 18 },
                },
              }}
              className={f.span}
            >
              <SpotlightCard className="flex h-full flex-col p-6 sm:p-7">
                <span
                  className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl border ${
                    f.feature
                      ? "border-[color-mix(in_oklab,var(--color-signal)_30%,transparent)] bg-[color-mix(in_oklab,var(--color-signal)_14%,transparent)] text-[var(--color-signal)]"
                      : "border-[var(--color-line)] bg-[var(--color-surface-2)] text-[var(--color-ink-soft)]"
                  }`}
                >
                  <f.icon className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <h3 className="font-display text-base font-semibold text-[var(--color-ink)]">
                  {f.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-ink-mut)]">
                  {f.description}
                </p>
                {f.feature && (
                  <div className="mt-5 flex gap-2">
                    <span className="rounded-lg border border-[var(--color-line)] bg-[var(--color-base)] px-3 py-1.5 font-mono text-xs text-[var(--color-ink-soft)]">
                      explain simply
                    </span>
                    <span className="rounded-lg border border-[color-mix(in_oklab,var(--color-signal)_28%,transparent)] bg-[color-mix(in_oklab,var(--color-signal)_12%,transparent)] px-3 py-1.5 font-mono text-xs text-[var(--color-signal-hi)]">
                      go deep
                    </span>
                  </div>
                )}
              </SpotlightCard>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
