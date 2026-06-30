"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

const codeLines = [
  { text: "// Today's concept:", color: "text-[#6c7086]" },
  { text: "// The Event Loop", color: "text-[#6c7086]" },
  { text: "", color: "" },
  { text: "function eventLoop() {", color: "text-[#89b4fa]" },
  { text: "  while (stack.length) {", color: "text-[#a6e3a1]" },
  { text: "    const task = stack.pop()", color: "text-[#cdd6f4]" },
  { text: "    execute(task)", color: "text-[#f9e2af]" },
  { text: "    microtasks.forEach(flush)", color: "text-[#cdd6f4]" },
  { text: "    render()", color: "text-[#fab387]" },
  { text: "  }", color: "text-[#a6e3a1]" },
  { text: "}", color: "text-[#89b4fa]" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring" as const,
      stiffness: 100,
      damping: 20,
    },
  },
};

export function Hero() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[90vh] flex items-center overflow-hidden pt-24 sm:pt-28"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full">
        <motion.div
          className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          style={{ opacity }}
        >
          {/* Left: Text */}
          <div className="max-w-xl">
            <motion.div variants={itemVariants}>
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 text-[#A3A3A3] text-xs font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
                5&ndash;15 minutes a day
              </span>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.05] tracking-tight text-[#FAFAFA] mt-6"
            >
              Become a better
              <br />
              <span className="text-[#2563EB]">engineer</span>
              {" "}in <span className="font-accent">10 minutes</span>
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="text-lg text-[#A3A3A3] mt-6 leading-relaxed max-w-lg"
            >
              One carefully selected concept every day. No fluff, no filler. Just the foundational knowledge every engineer needs.
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row items-start gap-4 mt-8"
            >
              <Link href="/onboarding">
                <Button size="lg" className="text-base px-10">
                  Start Learning Free
                </Button>
              </Link>
              <a href="#paths">
                <Button variant="secondary" size="lg" className="text-base">
                  Explore Paths
                </Button>
              </a>
            </motion.div>

            {/* Stats */}
            <motion.div
              variants={itemVariants}
              className="mt-12 flex flex-wrap items-center gap-8"
            >
              {[
                { label: "Learning Paths", value: "4" },
                { label: "Daily Lessons", value: "365+" },
                { label: "Concepts", value: "200+" },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="text-2xl font-bold text-[#FAFAFA]">
                    {stat.value}
                  </div>
                  <div className="text-sm text-[#A3A3A3] mt-0.5">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right: Code editor mockup */}
          <motion.div
            variants={itemVariants}
            className="hidden lg:block relative"
          >
            <div className="bg-[#1e1e2e] rounded-2xl overflow-hidden shadow-2xl shadow-black/10 border border-[#313244]">
              {/* Title bar */}
              <div className="flex items-center justify-between px-4 py-3 bg-[#181825] border-b border-[#313244]">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#f38ba8]" />
                  <div className="w-3 h-3 rounded-full bg-[#f9e2af]" />
                  <div className="w-3 h-3 rounded-full bg-[#a6e3a1]" />
                </div>
                <span className="text-xs text-[#6c7086] font-mono">lesson.ts</span>
                <div className="w-16" />
              </div>
              {/* Code lines */}
              <div className="p-5 font-mono text-sm leading-7">
                {codeLines.map((line, i) => (
                  <div key={i} className="flex">
                    <span className="text-[#6c7086] w-8 text-right mr-4 select-none text-xs">
                      {i + 1}
                    </span>
                    <span className={`${line.color} ${line.text === "" ? "select-none" : ""}`}>
                      {line.text || "\u00A0"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            {/* Decorative dot pattern */}
            <div className="absolute -bottom-4 -right-4 w-24 h-24 opacity-[0.04]">
              <div className="grid grid-cols-4 gap-2">
                {Array.from({ length: 16 }).map((_, i) => (
                  <div key={i} className="w-2 h-2 rounded-full bg-[#171717]" />
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
