"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

const steps = [
  { number: "01", title: "Pick your path", description: "Choose Frontend, Backend, DevOps, or System Design." },
  { number: "02", title: "One concept a day", description: "Each day brings one carefully ordered concept — no skipping ahead." },
  { number: "03", title: "Understand deeply", description: "Every lesson covers the why, how, and real-world use — not just syntax." },
  { number: "04", title: "Test yourself", description: "A quick 5-question quiz locks in retention. No grades, just understanding." },
  { number: "05", title: "Build your knowledge graph", description: "Watch your understanding grow as concepts connect into a complete mental model." },
];

const lineVariants = {
  hidden: { scaleY: 0 },
  visible: {
    scaleY: 1,
    transition: { duration: 1, ease: [0.25, 0.1, 0.25, 1] as const },
  },
};

const stepVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: {
      delay: i * 0.1,
      type: "spring" as const,
      stiffness: 100,
      damping: 20,
    },
  }),
};

export function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="how-it-works" className="relative py-28 sm:py-36 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-[#FAFAFA] tracking-tight">
            How it works
          </h2>
          <p className="text-lg text-[#A3A3A3] mt-4">
            Five minutes to read. Five to understand. <span className="font-accent">A lifetime of mastery.</span>
          </p>
        </div>

        {/* Timeline */}
        <div ref={ref} className="relative max-w-2xl">
          {/* Vertical line */}
          <motion.div
            className="absolute left-[19px] top-2 bottom-2 w-[1.5px] bg-white/20 origin-top"
            variants={lineVariants}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
          />

          {/* Steps */}
          <div className="space-y-10">
            {steps.map((step, i) => (
              <motion.div
                key={step.number}
                className="relative flex items-start gap-6 pl-0"
                custom={i}
                variants={stepVariants}
                initial="hidden"
                animate={isInView ? "visible" : "hidden"}
              >
                {/* Number circle */}
                <div className="relative z-10 flex-shrink-0">
                  <div className="w-10 h-10 rounded-full bg-accent border border-[#E5E5E5] flex items-center justify-center text-xs font-bold text-[#FAFAFA] shadow-sm">
                    {step.number}
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 pt-1">
                  <h3 className="text-lg font-semibold text-[#FAFAFA]">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#A3A3A3] mt-1 leading-relaxed">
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
