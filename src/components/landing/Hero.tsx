"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Flame } from "lucide-react";
import { Button } from "@/components/ui/Button";

const container = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.09, delayChildren: 0.15 } },
};
const item = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 90, damping: 18 },
  },
};

// A week of streak cells for the ambient panel
const week = [true, true, true, true, false, false, false];

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);

  return (
    <section
      ref={ref}
      className="relative flex min-h-[100dvh] items-center overflow-hidden pt-28 sm:pt-32"
    >
      <motion.div
        style={{ y, opacity }}
        className="mx-auto grid w-full max-w-[1180px] items-center gap-14 px-4 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10"
      >
        {/* ── Left column ── */}
        <motion.div variants={container} initial="hidden" animate="visible">
          <motion.div variants={item}>
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-line)] bg-[var(--color-surface-2)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink-soft)]">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--color-signal)] opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--color-signal)]" />
              </span>
              A new concept drops every morning
            </span>
          </motion.div>

          <motion.h1
            variants={item}
            className="display-tight mt-7 font-display text-[3.25rem] font-semibold text-[var(--color-ink)] sm:text-[4.25rem] lg:text-[4.75rem]"
          >
            Ten minutes a day
            <br />
            <span className="text-[var(--color-ink-mut)]">compounds into</span>{" "}
            <span className="text-[var(--color-signal)]">senior</span>.
          </motion.h1>

          <motion.p variants={item} className="prose-mut mt-6 text-lg">
            DevDaily hands you one carefully chosen engineering concept each morning —
            the problem it solves, how it works underneath, and where it breaks in
            production. Read it over coffee. Keep the streak.
          </motion.p>

          <motion.div variants={item} className="mt-9 flex flex-col items-start gap-3 sm:flex-row">
            <Link href="/onboarding">
              <Button size="lg" className="group">
                Start your streak
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Button>
            </Link>
            <a href="#paths">
              <Button variant="secondary" size="lg">
                Browse the paths
              </Button>
            </a>
          </motion.div>

          <motion.div variants={item} className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-5">
            {[
              { value: "4", label: "learning paths" },
              { value: "200+", label: "concepts" },
              { value: "365", label: "days of lessons" },
            ].map((s) => (
              <div key={s.label}>
                <div className="font-display text-2xl font-semibold text-[var(--color-ink)] tnum">
                  {s.value}
                </div>
                <div className="mt-0.5 text-sm text-[var(--color-ink-mut)]">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* ── Right column: today's concept panel ── */}
        <motion.div
          variants={item}
          initial="hidden"
          animate="visible"
          className="relative"
        >
          <div className="ring-grad p-[1px]">
            <div className="rounded-[calc(var(--radius-2xl)-1px)] bg-[var(--color-surface)] p-6 sm:p-7">
              {/* window bar */}
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2 font-mono text-xs text-[var(--color-ink-mut)]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-line-strong)]" />
                  today.lesson
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-md bg-[color-mix(in_oklab,var(--color-signal)_14%,transparent)] px-2 py-1 font-mono text-[0.7rem] text-[var(--color-signal-hi)]">
                  <Flame className="h-3 w-3" /> day 24
                </span>
              </div>

              <div className="eyebrow">frontend · rendering</div>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[var(--color-ink)]">
                The browser event loop
              </h2>

              {/* mono explainer lines */}
              <div className="mt-5 space-y-2.5 rounded-xl border border-[var(--color-line)] bg-[var(--color-base)] p-4 font-mono text-[0.8rem] leading-relaxed">
                <p className="text-[var(--color-ink-mut)]"># why it exists</p>
                <p className="text-[var(--color-ink-soft)]">
                  JS is single-threaded. The loop is how it stays{" "}
                  <span className="text-[var(--color-signal)]">responsive</span> anyway.
                </p>
                <p className="mt-3 text-[var(--color-ink-mut)]"># the cycle</p>
                <p className="text-[var(--color-ink-soft)]">
                  call stack → microtasks → render → macrotask → repeat
                </p>
              </div>

              {/* streak strip */}
              <div className="mt-5 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {week.map((done, i) => (
                    <span
                      key={i}
                      className={`h-6 w-6 rounded-md ${
                        done
                          ? "bg-[var(--color-signal)]"
                          : "border border-[var(--color-line)] bg-[var(--color-surface-2)]"
                      }`}
                      style={done ? { opacity: 0.55 + i * 0.11 } : undefined}
                    />
                  ))}
                </div>
                <span className="font-mono text-xs text-[var(--color-ink-mut)]">+40 XP</span>
              </div>
            </div>
          </div>

          {/* floating quiz chip for depth */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.7, type: "spring", stiffness: 200, damping: 18 }}
            className="glass absolute -bottom-5 -left-4 hidden items-center gap-3 rounded-2xl px-4 py-3 sm:flex"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-signal)] font-mono text-sm font-bold text-[var(--color-signal-ink)]">
              5/5
            </span>
            <div className="text-xs">
              <div className="font-semibold text-[var(--color-ink)]">Quiz cleared</div>
              <div className="text-[var(--color-ink-mut)]">retention locked in</div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}
