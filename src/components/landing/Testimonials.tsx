"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Quote } from "lucide-react";

const testimonials = [
  {
    quote:
      "I used to lose whole evenings to tutorials and retain none of it. The ten-minute format flipped that. Six months in, I actually understand how the browser paints a frame.",
    name: "Ade Olatunji",
    role: "Frontend developer, Lagos",
    image: "https://i.pravatar.cc/120?img=12",
    span: "sm:row-span-2",
  },
  {
    quote:
      "The ordering is the thing. I stopped bouncing between random topics and started building real depth.",
    name: "Priya Ramachandran",
    role: "Bootcamp grad",
    image: "https://i.pravatar.cc/120?img=45",
    span: "",
  },
  {
    quote:
      "Ten years shipping code without fully understanding it. DevDaily quietly filled the gaps I was too embarrassed to admit I had.",
    name: "Marcus Bähr",
    role: "Staff engineer",
    image: "https://i.pravatar.cc/120?img=33",
    span: "",
  },
  {
    quote:
      "The 'go deep' tutor mode reads like a senior sitting next to me. My streak is at 84 and I'm not stopping.",
    name: "Sofia Marchetti",
    role: "Backend engineer",
    image: "https://i.pravatar.cc/120?img=27",
    span: "sm:row-span-2",
  },
  {
    quote: "Interview prep baked into every concept meant I walked in calm. Got the offer.",
    name: "Daniel Kim",
    role: "New grad, SRE",
    image: "https://i.pravatar.cc/120?img=52",
    span: "",
  },
];

export function Testimonials() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="relative overflow-hidden py-28 sm:py-36">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-8">
        <div className="mb-14 max-w-2xl">
          <span className="eyebrow">from the desk</span>
          <h2 className="display-tight mt-4 font-display text-4xl font-semibold text-[var(--color-ink)] sm:text-5xl">
            Engineers who kept the streak
          </h2>
          <p className="prose-mut mt-5 text-lg">
            From first-job juniors to staff engineers filling old gaps.
          </p>
        </div>

        <div
          ref={ref}
          className="grid auto-rows-[1fr] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {testimonials.map((t, i) => (
            <motion.figure
              key={t.name}
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
              transition={{ delay: i * 0.1, type: "spring", stiffness: 90, damping: 18 }}
              className={`flex flex-col justify-between rounded-[var(--radius-xl)] border border-[var(--color-line)] bg-[var(--color-surface)] p-7 ${t.span}`}
            >
              <div>
                <Quote className="mb-4 h-5 w-5 text-[var(--color-signal)]" />
                <blockquote className="text-[15px] leading-relaxed text-[var(--color-ink-soft)]">
                  {t.quote}
                </blockquote>
              </div>
              <figcaption className="mt-7 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={t.image}
                  alt={`${t.name}, ${t.role}`}
                  width={40}
                  height={40}
                  className="h-10 w-10 rounded-xl object-cover"
                  loading="lazy"
                />
                <div>
                  <div className="text-sm font-semibold text-[var(--color-ink)]">{t.name}</div>
                  <div className="text-xs text-[var(--color-ink-mut)]">{t.role}</div>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
