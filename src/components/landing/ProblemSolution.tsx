"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { SectionReveal } from "@/components/ui/SectionReveal";

const problems = [
  "Not knowing what to learn next",
  "Tutorial fatigue — hours of videos with zero retention",
  "Overwhelming amount of content",
  "Lack of practical understanding",
];

const solutions = [
  "One carefully curated concept every day",
  "5–15 minute lessons — fits any schedule",
  "Structured learning paths with correct ordering",
  "Understanding over completion — not just 'what', but 'why'",
];

export function ProblemSolution() {
  const statsRef = useRef<HTMLDivElement>(null);
  const statsInView = useInView(statsRef, { once: true });

  return (
    <section className="relative py-28 sm:py-36 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <SectionReveal className="max-w-2xl mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-[#FAFAFA] tracking-tight">
            Information is abundant.
            <br />
            <span className="text-[#A3A3A3] font-accent">Direction is not.</span>
          </h2>
          <p className="text-lg text-[#A3A3A3] mt-4">
            Developers face a flood of tutorials, courses, and content every day. The problem isn&apos;t access to information — it&apos;s knowing what matters and in what order.
          </p>
        </SectionReveal>

        {/* Problem / Solution editorial layout */}
        <div className="grid md:grid-cols-2 gap-8 lg:gap-16">
          {/* Problem */}
          <SectionReveal direction="left">
            <div className="p-8 sm:p-10 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10">
              <div className="w-10 h-10 rounded-xl bg-[#FEF2F2]/80 flex items-center justify-center mb-5">
                <svg className="w-5 h-5 text-[#DC2626]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[#FAFAFA] mb-5">
                The Old Way
              </h3>
              <ul className="space-y-4">
                {problems.map((p, i) => (
                  <li key={i} className="flex items-start gap-3 text-[#D4D4D4]">
                    <span className="mt-2 w-1 h-1 rounded-full bg-[#DC2626] flex-shrink-0" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </SectionReveal>

          {/* Solution */}
          <SectionReveal direction="right">
            <div className="p-8 sm:p-10 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10">
              <div className="w-10 h-10 rounded-xl bg-[#F0FDF4]/80 flex items-center justify-center mb-5">
                <svg className="w-5 h-5 text-[#16A34A]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[#FAFAFA] mb-5">
                DevDaily
              </h3>
              <ul className="space-y-4">
                {solutions.map((s, i) => (
                  <li key={i} className="flex items-start gap-3 text-[#D4D4D4]">
                    <span className="mt-2 w-1 h-1 rounded-full bg-[#16A34A] flex-shrink-0" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </SectionReveal>
        </div>

        {/* Stats */}
        <SectionReveal className="mt-12">
          <div
            ref={statsRef}
            className="grid grid-cols-2 md:grid-cols-4 gap-4"
          >
            {[
              { value: "10k+", label: "Daily Active Learners" },
              { value: "200+", label: "Engineering Concepts" },
              { value: "4", label: "Learning Paths" },
              { value: "92%", label: "Retention Rate" },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                className="p-6 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 text-center"
                initial={{ opacity: 0, y: 20 }}
                animate={statsInView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: i * 0.08, duration: 0.4 }}
              >
                <div className="text-3xl font-bold text-[#FAFAFA]">
                  {stat.value}
                </div>
                <div className="text-sm text-[#A3A3A3] mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
