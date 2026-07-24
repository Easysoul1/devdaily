"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Check, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/Button";
import { LogoMark } from "@/components/ui/Logo";
import { learningPaths } from "@/lib/utils";

type Step = "welcome" | "path" | "goals" | "account" | "confirm";

const steps: { id: Step; title: string }[] = [
  { id: "welcome", title: "Experience" },
  { id: "path", title: "Path" },
  { id: "goals", title: "Goals" },
  { id: "account", title: "Account" },
  { id: "confirm", title: "Ready" },
];

const experienceLevels = [
  { value: "beginner", label: "Beginner", desc: "I know the basics but want deeper understanding" },
  { value: "intermediate", label: "Intermediate", desc: "I build things but have knowledge gaps" },
  { value: "advanced", label: "Advanced", desc: "I want to fill gaps and prepare for interviews" },
];

const goals = [
  { value: "job-prep", label: "Job preparation", desc: "Ace technical interviews and land a role" },
  { value: "skill-building", label: "Skill building", desc: "Become a stronger engineer steadily" },
  { value: "interview-prep", label: "Interview practice", desc: "Focus on system design and algorithms" },
  { value: "curiosity", label: "Curiosity", desc: "Explore and learn what interests me" },
];

const slideVariants = {
  enter: (direction: number) => ({ x: direction > 0 ? 300 : -300, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction < 0 ? 300 : -300, opacity: 0 }),
};

export default function OnboardingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [direction, setDirection] = useState(0);
  const [experience, setExperience] = useState("");
  const [selectedPath, setSelectedPath] = useState("");
  const [selectedGoal, setSelectedGoal] = useState("");
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const stepKeys = steps.map((s) => s.id);
  const currentId = stepKeys[currentStep];

  const goNext = async () => {
    if (currentStep === stepKeys.length - 2) {
      setIsCreating(true);
      setCreateError("");

      try {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            password: formData.password,
            pathSlug: selectedPath,
          }),
        });

        if (!res.ok) {
          const data = await res.json();
          const msg = data.error?.email?.[0] || data.error?._?.[0] || "Registration failed.";
          setCreateError(msg);
          setIsCreating(false);
          return;
        }

        const result = await signIn("credentials", {
          email: formData.email,
          password: formData.password,
          redirect: false,
        });

        if (result?.error) {
          setCreateError("Account created but sign-in failed. Please try logging in.");
          setIsCreating(false);
          return;
        }

        router.push("/dashboard");
        router.refresh();
      } catch {
        setCreateError("Something went wrong. Please try again.");
        setIsCreating(false);
      }
      return;
    }

    if (currentStep < stepKeys.length - 1) {
      setDirection(1);
      setCurrentStep((prev) => prev + 1);
    }
  };

  const goBack = () => {
    if (currentStep > 0) {
      setDirection(-1);
      setCurrentStep((prev) => prev - 1);
    }
  };

  const canProceed = () => {
    switch (currentId) {
      case "welcome": return !!experience;
      case "path": return !!selectedPath;
      case "goals": return !!selectedGoal;
      case "account": return formData.name && formData.email && formData.password.length >= 6;
      default: return true;
    }
  };

  const optionCard = (active: boolean) =>
    `w-full rounded-xl border p-5 text-left transition-colors ${
      active
        ? "border-[var(--color-signal)] bg-[color-mix(in_oklab,var(--color-signal)_10%,transparent)]"
        : "border-[var(--color-line)] hover:border-[var(--color-line-strong)]"
    }`;

  const fieldClass =
    "w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-surface-2)] px-4 py-3 text-sm text-[var(--color-ink)] placeholder-[var(--color-ink-faint)] transition-colors focus:border-[var(--color-signal)] focus:outline-none focus:ring-2 focus:ring-[color-mix(in_oklab,var(--color-signal)_35%,transparent)]";

  return (
    <div className="relative flex min-h-[100dvh] flex-col overflow-hidden bg-[var(--color-base)]">
      <div className="pointer-events-none fixed left-1/2 top-0 z-0 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/3 rounded-full bg-[color-mix(in_oklab,var(--color-signal)_8%,transparent)] blur-[130px]" />
      <div className="dotgrid pointer-events-none fixed inset-0 z-0 opacity-50" />

      {/* Top bar */}
      <header className="relative z-10 flex h-16 items-center justify-between border-b border-[var(--color-line)] bg-[color-mix(in_oklab,var(--color-base)_70%,transparent)] px-4 backdrop-blur-md sm:h-20 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5" aria-label="DevDaily home">
          <LogoMark className="h-8 w-8" />
          <span className="font-display text-lg font-semibold tracking-tight text-[var(--color-ink)]">
            dev<span className="text-[var(--color-signal)]">daily</span>
          </span>
        </Link>

        <div className="flex items-center gap-2" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={currentStep + 1}>
          {steps.map((step, i) => (
            <span
              key={step.id}
              className={`h-2 rounded-full transition-all duration-500 ${
                i === currentStep
                  ? "w-6 bg-[var(--color-signal)]"
                  : i < currentStep
                  ? "w-2 bg-[var(--color-signal-hi)]"
                  : "w-2 bg-[var(--color-line-strong)]"
              }`}
            />
          ))}
        </div>

        <div className="w-16" />
      </header>

      <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentId}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: "spring", stiffness: 200, damping: 25 }}
              className="rounded-[var(--radius-xl)] border border-[var(--color-line)] bg-[color-mix(in_oklab,var(--color-surface)_88%,transparent)] p-8 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-10"
            >
              {currentId === "welcome" && (
                <div>
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-ink-mut)]">Step 1 of 5</span>
                  <h1 className="mb-2 mt-3 font-display text-2xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-3xl">
                    What&apos;s your level?
                  </h1>
                  <p className="mb-8 text-[var(--color-ink-mut)]">We&apos;ll tailor your daily concepts to match your experience.</p>
                  <div className="space-y-3">
                    {experienceLevels.map((level) => (
                      <motion.button
                        key={level.value}
                        onClick={() => setExperience(level.value)}
                        className={optionCard(experience === level.value)}
                        whileHover={{ scale: 1.005 }}
                        whileTap={{ scale: 0.99 }}
                      >
                        <div className="font-semibold text-[var(--color-ink)]">{level.label}</div>
                        <div className="mt-1 text-sm text-[var(--color-ink-mut)]">{level.desc}</div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {currentId === "path" && (
                <div>
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-ink-mut)]">Step 2 of 5</span>
                  <h1 className="mb-2 mt-3 font-display text-2xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-3xl">
                    Choose your path
                  </h1>
                  <p className="mb-8 text-[var(--color-ink-mut)]">Pick the track that matches your goals. You can switch later.</p>
                  <div className="space-y-3">
                    {learningPaths.map((path) => (
                      <motion.button
                        key={path.id}
                        onClick={() => setSelectedPath(path.id)}
                        className={optionCard(selectedPath === path.id)}
                        whileHover={{ scale: 1.005 }}
                        whileTap={{ scale: 0.99 }}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="flex h-9 w-9 items-center justify-center rounded-lg"
                            style={{ background: `color-mix(in oklab, ${path.color} 16%, transparent)`, color: path.color }}
                          >
                            {path.icon && <path.icon className="h-4 w-4" />}
                          </span>
                          <div>
                            <div className="font-semibold text-[var(--color-ink)]">{path.title}</div>
                            <div className="mt-0.5 text-sm text-[var(--color-ink-mut)]">{path.description}</div>
                          </div>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {currentId === "goals" && (
                <div>
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-ink-mut)]">Step 3 of 5</span>
                  <h1 className="mb-2 mt-3 font-display text-2xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-3xl">
                    What&apos;s your goal?
                  </h1>
                  <p className="mb-8 text-[var(--color-ink-mut)]">This helps us curate the right concepts for you.</p>
                  <div className="space-y-3">
                    {goals.map((goal) => (
                      <motion.button
                        key={goal.value}
                        onClick={() => setSelectedGoal(goal.value)}
                        className={optionCard(selectedGoal === goal.value)}
                        whileHover={{ scale: 1.005 }}
                        whileTap={{ scale: 0.99 }}
                      >
                        <div className="font-semibold text-[var(--color-ink)]">{goal.label}</div>
                        <div className="mt-1 text-sm text-[var(--color-ink-mut)]">{goal.desc}</div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {currentId === "account" && (
                <div>
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-ink-mut)]">Step 4 of 5</span>
                  <h1 className="mb-2 mt-3 font-display text-2xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-3xl">
                    Create your account
                  </h1>
                  <p className="mb-8 text-[var(--color-ink-mut)]">Free forever. No credit card needed.</p>
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="ob-name" className="mb-1.5 block text-sm font-medium text-[var(--color-ink-soft)]">Name</label>
                      <input
                        id="ob-name"
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Your full name"
                        className={fieldClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="ob-email" className="mb-1.5 block text-sm font-medium text-[var(--color-ink-soft)]">Email</label>
                      <input
                        id="ob-email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="you@example.com"
                        className={fieldClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="ob-password" className="mb-1.5 block text-sm font-medium text-[var(--color-ink-soft)]">Password</label>
                      <input
                        id="ob-password"
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        placeholder="At least 6 characters"
                        className={fieldClass}
                      />
                    </div>
                    {createError && (
                      <div className="flex items-center gap-2 rounded-xl border border-[color-mix(in_oklab,var(--color-bad)_35%,transparent)] bg-[color-mix(in_oklab,var(--color-bad)_10%,transparent)] p-3 text-sm text-[var(--color-bad)]">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        {createError}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {currentId === "confirm" && (
                <motion.div
                  className="py-4 text-center"
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 100, damping: 15 }}
                >
                  <motion.div
                    className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[var(--color-signal)]"
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 1, delay: 0.3 }}
                  >
                    <Check className="h-10 w-10 text-[var(--color-signal-ink)]" strokeWidth={2.5} />
                  </motion.div>
                  <h1 className="mb-2 font-display text-2xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-3xl">
                    You&apos;re all set
                  </h1>
                  <p className="mb-4 text-[var(--color-ink-mut)]">
                    Your daily journey begins now. Your first concept is waiting on the dashboard.
                  </p>
                  <div className="mb-8 space-y-2 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface-2)] p-5 text-left">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[var(--color-ink-mut)]">Path</span>
                      <span className="font-medium capitalize text-[var(--color-ink)]">{selectedPath}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[var(--color-ink-mut)]">Goal</span>
                      <span className="font-medium text-[var(--color-ink)]">{goals.find((g) => g.value === selectedGoal)?.label}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[var(--color-ink-mut)]">Level</span>
                      <span className="font-medium capitalize text-[var(--color-ink)]">{experience}</span>
                    </div>
                  </div>
                  <Link href="/dashboard">
                    <Button size="lg" className="w-full">Go to dashboard</Button>
                  </Link>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>

          {currentId !== "confirm" && (
            <div className="mt-6 flex items-center justify-between">
              <motion.button
                onClick={goBack}
                className="px-5 py-3 text-sm font-medium text-[var(--color-ink-mut)] transition-colors hover:text-[var(--color-ink)]"
                whileHover={{ x: -2 }}
                whileTap={{ scale: 0.97 }}
              >
                ← Back
              </motion.button>
              <motion.button
                onClick={goNext}
                disabled={!canProceed() || isCreating}
                className="flex items-center gap-2 rounded-xl bg-[var(--color-signal)] px-6 py-3 text-sm font-semibold text-[var(--color-signal-ink)] shadow-[0_8px_24px_-10px_var(--color-signal)] transition-colors disabled:cursor-not-allowed disabled:opacity-40"
                whileHover={canProceed() && !isCreating ? { scale: 1.02 } : {}}
                whileTap={canProceed() && !isCreating ? { scale: 0.97 } : {}}
              >
                {isCreating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Creating
                  </>
                ) : currentStep === stepKeys.length - 2 ? (
                  "Create account"
                ) : (
                  "Continue"
                )}
              </motion.button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
