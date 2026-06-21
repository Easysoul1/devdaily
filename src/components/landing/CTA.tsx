"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { SectionReveal } from "@/components/ui/SectionReveal";
import Link from "next/link";

export function CTA() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubmitted(true);
    }
  };

  return (
    <section className="relative py-28 sm:py-36 overflow-hidden">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
        <SectionReveal>
          <h2 className="text-4xl sm:text-5xl font-bold text-[#FAFAFA] tracking-tight leading-tight">
            Start your journey today.
            <br />
            <span className="text-[#A3A3A3]">One concept at a time.</span>
          </h2>
          <p className="text-lg text-[#A3A3A3] mt-4 max-w-xl mx-auto">
            Join thousands of developers who are becoming better engineers through daily, structured learning.
          </p>
        </SectionReveal>

        <SectionReveal delay={0.15} className="mt-10">
          {!submitted ? (
            <form
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto"
            >
              <div className="relative w-full">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  className="w-full px-5 py-3.5 rounded-xl bg-white/5 border border-white/15 text-[#FAFAFA] placeholder-[#737373] text-base focus:outline-none focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]/20 transition-all"
                />
              </div>
              <Button type="submit" className="w-full sm:w-auto whitespace-nowrap">
                Get Early Access
              </Button>
            </form>
          ) : (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-[#052E16]/80 border border-[#166534]"
            >
              <svg className="w-5 h-5 text-[#16A34A]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-[#16A34A] font-medium">
                You&apos;re on the list! Check your inbox.
              </span>
            </motion.div>
          )}
        </SectionReveal>

        <SectionReveal delay={0.25} className="mt-6">
          <p className="text-xs text-[#A3A3A3]">
            No spam. Unsubscribe anytime. Start free, no credit card required.
          </p>
        </SectionReveal>

        <SectionReveal delay={0.35} className="mt-12">
          <Link href="/onboarding">
            <Button variant="outline" size="lg">
              Start Learning Now &rarr;
            </Button>
          </Link>
        </SectionReveal>
      </div>
    </section>
  );
}
