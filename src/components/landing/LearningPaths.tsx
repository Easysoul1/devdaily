"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { SectionReveal } from "@/components/ui/SectionReveal";
import { learningPaths } from "@/lib/utils";

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 80, damping: 16 },
  },
};

export function LearningPaths() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });

  return (
    <section id="paths" className="relative py-28 sm:py-36">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionReveal className="max-w-2xl mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-[#FAFAFA] tracking-tight">
            Choose your journey
          </h2>
          <p className="text-lg text-[#A3A3A3] mt-4">
            Four carefully curated paths. Each concept builds on the last — in the right order.
          </p>
        </SectionReveal>

        <motion.div
          ref={ref}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5"
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
        >
          {learningPaths.map((path) => (
            <motion.div
              key={path.id}
              variants={cardVariants}
              className="group relative p-6 sm:p-8 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 hover:shadow-lg hover:shadow-black/20 transition-all duration-300"
            >
              {/* Icon */}
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white mb-5"
                style={{ backgroundColor: path.color }}
              >
                <path.icon className="w-5 h-5" />
              </div>

              <h3 className="text-lg font-bold text-[#FAFAFA] mb-2">
                {path.title}
              </h3>
              <p className="text-sm text-[#A3A3A3] leading-relaxed mb-5">
                {path.description}
              </p>

              {/* Topics */}
              <div className="flex flex-wrap gap-1.5">
                {path.topics.slice(0, 4).map((topic) => (
                  <span
                    key={topic}
                    className="px-2 py-0.5 rounded-md text-xs font-medium bg-white/10 text-[#D4D4D4] border border-white/15"
                  >
                    {topic}
                  </span>
                ))}
                {path.topics.length > 4 && (
                  <span className="px-2 py-0.5 rounded-md text-xs font-medium text-[#A3A3A3]">
                    +{path.topics.length - 4}
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
