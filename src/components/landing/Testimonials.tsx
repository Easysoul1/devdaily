"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

const testimonials = [
  {
    quote: "I used to spend hours on YouTube watching tutorials and retaining nothing. DevDaily's 10-minute format changed everything. Six months in, and I finally understand how the browser actually works.",
    name: "Alex Chen",
    role: "Junior Frontend Developer",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
  },
  {
    quote: "The structured progression is what sets DevDaily apart. Instead of jumping between random topics, I'm building real depth — one concept at a time. The interview prep alone is worth it.",
    name: "Sarah Mitchell",
    role: "Bootcamp Graduate",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face",
  },
  {
    quote: "After 10 years of building things without truly understanding them, DevDaily helped me fill the gaps. The 'Explain Like I'm 12' feature is surprisingly effective even for experienced devs.",
    name: "Marcus Johnson",
    role: "Senior Engineer",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face",
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.15,
      type: "spring" as const,
      stiffness: 80,
      damping: 15,
    },
  }),
};

export function Testimonials() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="relative py-28 sm:py-36 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-[#FAFAFA] tracking-tight">
            What learners are saying
          </h2>
          <p className="text-lg text-[#A3A3A3] mt-4">
            From junior devs to senior engineers — DevDaily fits every level.
          </p>
        </div>

        <div ref={ref} className="space-y-6">
          {/* Row 1: two cards */}
          <div className="grid md:grid-cols-2 gap-6">
            {testimonials.slice(0, 2).map((t, i) => (
              <motion.div
                key={t.name}
                custom={i}
                variants={cardVariants}
                initial="hidden"
                animate={isInView ? "visible" : "hidden"}
                className="p-8 sm:p-10 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 shadow-lg shadow-black/20"
              >
                <svg className="w-6 h-6 text-white/30 mb-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10H14.017zM0 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151C7.546 6.068 5.983 8.789 5.983 11H10v10H0z" />
                </svg>
                <p className="text-[#D4D4D4] leading-relaxed mb-8 text-sm sm:text-base">
                  {t.quote}
                </p>
                <div className="flex items-center gap-3">
                  <img
                    src={t.image}
                    alt={t.name}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-white"
                  />
                  <div>
                    <div className="text-sm font-semibold text-[#FAFAFA]">
                      {t.name}
                    </div>
                    <div className="text-xs text-[#A3A3A3]">{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Row 2: single centered card */}
          <div className="flex justify-center">
            <motion.div
              custom={2}
              variants={cardVariants}
              initial="hidden"
              animate={isInView ? "visible" : "hidden"}
              className="w-full md:w-2/3 p-8 sm:p-10 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 shadow-lg shadow-black/20"
            >
              <svg className="w-6 h-6 text-white/30 mb-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10H14.017zM0 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151C7.546 6.068 5.983 8.789 5.983 11H10v10H0z" />
              </svg>
              <p className="text-[#D4D4D4] leading-relaxed mb-8 text-sm sm:text-base">
                {testimonials[2].quote}
              </p>
              <div className="flex items-center gap-3">
                <img
                  src={testimonials[2].image}
                  alt={testimonials[2].name}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-white"
                />
                <div>
                  <div className="text-sm font-semibold text-[#FAFAFA]">
                    {testimonials[2].name}
                  </div>
                  <div className="text-xs text-[#A3A3A3]">{testimonials[2].role}</div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
