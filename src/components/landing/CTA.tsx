"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SectionReveal } from "@/components/ui/SectionReveal";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function CTA() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    setSubmitted(true);
  };

  return (
    <section className="relative py-28 sm:py-36">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-8">
        <div className="ring-grad overflow-hidden p-[1px]">
          <div className="dotgrid relative rounded-[calc(var(--radius-2xl)-1px)] bg-[var(--color-surface)] px-6 py-16 text-center sm:px-10 sm:py-20">
            <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-[var(--color-signal)] opacity-[0.08] blur-3xl" />
            <SectionReveal className="relative">
              <h2 className="display-tight mx-auto max-w-2xl font-display text-4xl font-semibold text-[var(--color-ink)] sm:text-5xl">
                Tomorrow&apos;s concept is already waiting.
              </h2>
              <p className="prose-mut mx-auto mt-5 text-lg">
                Start free. No card, no course to grind through — just the next right
                thing to learn, every morning.
              </p>
            </SectionReveal>

            <SectionReveal delay={0.12} className="relative mt-10">
              {!submitted ? (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="mx-auto flex max-w-md flex-col items-stretch gap-3 sm:flex-row"
                >
                  <div className="flex-1 text-left">
                    <label htmlFor="cta-email" className="sr-only">
                      Email address
                    </label>
                    <input
                      id="cta-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError("");
                      }}
                      placeholder="you@company.com"
                      aria-invalid={!!error}
                      aria-describedby={error ? "cta-email-error" : undefined}
                      className={`w-full rounded-xl border bg-[var(--color-base)] px-4 py-3 text-[var(--color-ink)] transition-colors placeholder:text-[var(--color-ink-faint)] focus:outline-none ${
                        error
                          ? "border-[var(--color-bad)]"
                          : "border-[var(--color-line-strong)] focus:border-[var(--color-signal)]"
                      }`}
                    />
                    {error && (
                      <p id="cta-email-error" className="mt-1.5 text-sm text-[var(--color-bad)]">
                        {error}
                      </p>
                    )}
                  </div>
                  <Button type="submit" className="whitespace-nowrap">
                    Claim your seat
                  </Button>
                </form>
              ) : (
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="mx-auto inline-flex items-center gap-3 rounded-2xl border border-[color-mix(in_oklab,var(--color-signal)_30%,transparent)] bg-[color-mix(in_oklab,var(--color-signal)_12%,transparent)] px-6 py-4"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-signal)]">
                    <Check className="h-4 w-4 text-[var(--color-signal-ink)]" strokeWidth={3} />
                  </span>
                  <span className="font-medium text-[var(--color-ink)]">
                    You&apos;re in. Check your inbox to pick a path.
                  </span>
                </motion.div>
              )}
            </SectionReveal>

            <SectionReveal delay={0.2} className="relative mt-8">
              <Link href="/onboarding" className="inline-block">
                <Button variant="outline" size="lg" className="group">
                  Or start learning now
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Button>
              </Link>
            </SectionReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
