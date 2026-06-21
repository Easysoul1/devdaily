"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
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
  { value: "job-prep", label: "Job Preparation", desc: "Ace technical interviews and land a role" },
  { value: "skill-building", label: "Skill Building", desc: "Become a stronger engineer steadily" },
  { value: "interview-prep", label: "Interview Practice", desc: "Focus on system design and algorithms" },
  { value: "curiosity", label: "Curiosity", desc: "Explore and learn what interests me" },
];

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 300 : -300,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction < 0 ? 300 : -300,
    opacity: 0,
  }),
};

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [direction, setDirection] = useState(0);
  const [experience, setExperience] = useState("");
  const [selectedPath, setSelectedPath] = useState("");
  const [selectedGoal, setSelectedGoal] = useState("");
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });

  const stepKeys = steps.map((s) => s.id);
  const currentId = stepKeys[currentStep];

  const goNext = () => {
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

  return (
    <div className="min-h-screen bg-[#F5F5F7] flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 sm:px-8 h-16 sm:h-20 bg-white border-b border-[#E5E5E5]">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-base font-bold text-[#171717]">
            Dev<span className="text-[#2563EB]">Daily</span>
          </span>
        </Link>

        {/* Progress dots */}
        <div className="flex items-center gap-2">
          {steps.map((step, i) => (
            <div key={step.id} className="flex items-center gap-2">
              <div
                className={`w-2 h-2 rounded-full transition-all duration-500 ${
                  i === currentStep
                    ? "bg-[#171717] w-6"
                    : i < currentStep
                    ? "bg-[#171717]"
                    : "bg-[#E5E5E5]"
                }`}
              />
            </div>
          ))}
        </div>

        <div className="w-16" />
      </div>

      {/* Main content */}
      <div className="flex-1 flex items-center justify-center py-12 px-4">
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
              className="bg-white rounded-2xl p-8 sm:p-10 shadow-sm border border-[#E5E5E5]"
            >
              {/* Step: Welcome */}
              {currentId === "welcome" && (
                <div>
                  <span className="text-xs font-semibold tracking-widest text-[#737373] uppercase">
                    Step 1 of 5
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] mt-3 mb-2">
                    What&apos;s your level?
                  </h2>
                  <p className="text-[#737373] mb-8">
                    We&apos;ll tailor your daily concepts to match your experience.
                  </p>
                  <div className="space-y-3">
                    {experienceLevels.map((level) => (
                      <motion.button
                        key={level.value}
                        onClick={() => setExperience(level.value)}
                        className={`w-full text-left p-5 rounded-xl border-2 transition-all ${
                          experience === level.value
                            ? "border-[#171717] bg-[#F5F5F7]"
                            : "border-[#E5E5E5] hover:border-[#171717]/30"
                        }`}
                        whileHover={{ scale: 1.005 }}
                        whileTap={{ scale: 0.99 }}
                      >
                        <div className="font-semibold text-[#171717]">{level.label}</div>
                        <div className="text-sm text-[#737373] mt-1">{level.desc}</div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step: Path */}
              {currentId === "path" && (
                <div>
                  <span className="text-xs font-semibold tracking-widest text-[#737373] uppercase">
                    Step 2 of 5
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] mt-3 mb-2">
                    Choose your path
                  </h2>
                  <p className="text-[#737373] mb-8">
                    Pick the track that matches your goals. You can always switch later.
                  </p>
                  <div className="space-y-3">
                    {learningPaths.map((path) => (
                      <motion.button
                        key={path.id}
                        onClick={() => setSelectedPath(path.id)}
                        className={`w-full text-left p-5 rounded-xl border-2 transition-all ${
                          selectedPath === path.id
                            ? "border-[#171717] bg-[#F5F5F7]"
                            : "border-[#E5E5E5] hover:border-[#171717]/30"
                        }`}
                        whileHover={{ scale: 1.005 }}
                        whileTap={{ scale: 0.99 }}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white"
                            style={{ backgroundColor: path.color }}
                          >
                            {path.icon && <path.icon className="w-4 h-4" />}
                          </div>
                          <div>
                            <div className="font-semibold text-[#171717]">{path.title}</div>
                            <div className="text-sm text-[#737373] mt-0.5">{path.description}</div>
                          </div>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step: Goals */}
              {currentId === "goals" && (
                <div>
                  <span className="text-xs font-semibold tracking-widest text-[#737373] uppercase">
                    Step 3 of 5
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] mt-3 mb-2">
                    What&apos;s your goal?
                  </h2>
                  <p className="text-[#737373] mb-8">
                    This helps us curate the right concepts for you.
                  </p>
                  <div className="space-y-3">
                    {goals.map((goal) => (
                      <motion.button
                        key={goal.value}
                        onClick={() => setSelectedGoal(goal.value)}
                        className={`w-full text-left p-5 rounded-xl border-2 transition-all ${
                          selectedGoal === goal.value
                            ? "border-[#171717] bg-[#F5F5F7]"
                            : "border-[#E5E5E5] hover:border-[#171717]/30"
                        }`}
                        whileHover={{ scale: 1.005 }}
                        whileTap={{ scale: 0.99 }}
                      >
                        <div className="font-semibold text-[#171717]">{goal.label}</div>
                        <div className="text-sm text-[#737373] mt-1">{goal.desc}</div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step: Account */}
              {currentId === "account" && (
                <div>
                  <span className="text-xs font-semibold tracking-widest text-[#737373] uppercase">
                    Step 4 of 5
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] mt-3 mb-2">
                    Create your account
                  </h2>
                  <p className="text-[#737373] mb-8">
                    Free forever. No credit card needed.
                  </p>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-[#171717] mb-1.5">Name</label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Your full name"
                        className="w-full px-4 py-3 rounded-xl border border-[#E5E5E5] text-[#171717] placeholder-[#A3A3A3] focus:outline-none focus:border-[#171717] focus:ring-1 focus:ring-[#171717]/10 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#171717] mb-1.5">Email</label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="you@example.com"
                        className="w-full px-4 py-3 rounded-xl border border-[#E5E5E5] text-[#171717] placeholder-[#A3A3A3] focus:outline-none focus:border-[#171717] focus:ring-1 focus:ring-[#171717]/10 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#171717] mb-1.5">Password</label>
                      <input
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        placeholder="At least 6 characters"
                        className="w-full px-4 py-3 rounded-xl border border-[#E5E5E5] text-[#171717] placeholder-[#A3A3A3] focus:outline-none focus:border-[#171717] focus:ring-1 focus:ring-[#171717]/10 transition-all"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step: Confirm */}
              {currentId === "confirm" && (
                <motion.div
                  className="text-center py-4"
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 100, damping: 15 }}
                >
                  <motion.div
                    className="w-20 h-20 rounded-full bg-[#171717] flex items-center justify-center mx-auto mb-6"
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 1, delay: 0.3 }}
                  >
                    <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </motion.div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] mb-2">
                    You&apos;re all set!
                  </h2>
                  <p className="text-[#737373] mb-4">
                    Your daily journey begins tomorrow. Check your email for your first concept.
                  </p>
                  <div className="bg-[#F5F5F7] rounded-xl p-5 text-left space-y-2 mb-8">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[#737373]">Path</span>
                      <span className="font-medium text-[#171717] capitalize">{selectedPath}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[#737373]">Goal</span>
                      <span className="font-medium text-[#171717] capitalize">
                        {goals.find((g) => g.value === selectedGoal)?.label}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[#737373]">Level</span>
                      <span className="font-medium text-[#171717] capitalize">{experience}</span>
                    </div>
                  </div>
                  <Link href="/dashboard">
                    <Button size="lg" className="w-full">Go to Dashboard</Button>
                  </Link>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation buttons */}
          {currentId !== "confirm" && (
            <div className="flex items-center justify-between mt-6">
              <motion.button
                onClick={goBack}
                className="px-5 py-3 text-sm font-medium text-[#737373] hover:text-[#171717] transition-colors"
                whileHover={{ x: -2 }}
                whileTap={{ scale: 0.97 }}
              >
                &larr; Back
              </motion.button>
              <motion.button
                onClick={goNext}
                disabled={!canProceed()}
                className="px-6 py-3 rounded-xl bg-[#171717] text-white font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                whileHover={canProceed() ? { scale: 1.02 } : {}}
                whileTap={canProceed() ? { scale: 0.97 } : {}}
              >
                {currentStep === stepKeys.length - 2 ? "Create Account" : "Continue"}
              </motion.button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
