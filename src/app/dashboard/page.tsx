"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { ProgressBar } from "@/components/ui/ProgressBar";

const navItems = [
  { label: "Dashboard", icon: "D", href: "/dashboard", active: true },
  { label: "Today's Lesson", icon: "L", href: "/lesson", active: false },
  { label: "Progress", icon: "P", href: "#", active: false },
  { label: "Knowledge Graph", icon: "K", href: "#", active: false },
  { label: "Settings", icon: "S", href: "#", active: false },
];

const upcomingConcepts = [
  { day: "Tomorrow", topic: "Event Loop & Microtasks", time: "8 min", difficulty: "Intermediate" },
  { day: "Day 3", topic: "Rendering Pipeline", time: "10 min", difficulty: "Advanced" },
  { day: "Day 4", topic: "Virtual DOM & Reconciliation", time: "12 min", difficulty: "Advanced" },
  { day: "Day 5", topic: "State Management Patterns", time: "7 min", difficulty: "Intermediate" },
];

const recentActivity = [
  { action: "Completed lesson", topic: "How the Browser Works", xp: 10, time: "2h ago" },
  { action: "Passed quiz", topic: "HTTP & REST APIs", xp: 20, time: "yesterday" },
  { action: "Completed lesson", topic: "Authentication vs Authorization", xp: 10, time: "2 days ago" },
  { action: "Earned achievement", topic: "7-Day Streak", xp: 50, time: "3 days ago" },
];

export default function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const streak = 12;
  const xp = 3450;
  const nextLevelXp = 4000;
  const lessonsCompleted = 34;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08 },
    },
  } as const;

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring" as const, stiffness: 80, damping: 15 },
    },
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] flex">
      {/* Sidebar */}
      <motion.div
        className="hidden md:flex flex-col bg-white border-r border-[#E5E5E5]"
        animate={{ width: sidebarOpen ? 240 : 72 }}
        transition={{ type: "spring", stiffness: 200, damping: 25 }}
      >
        {/* Logo */}
        <div className="flex items-center justify-between p-4 h-16 border-b border-[#E5E5E5]">
          <Link href="/" className="flex items-center gap-2 overflow-hidden">
            <div className="w-8 h-8 min-w-[32px] rounded-lg bg-[#171717] flex items-center justify-center">
              <span className="text-white font-bold text-sm">D</span>
            </div>
            <AnimatePresence>
              {sidebarOpen && (
                <motion.span
                  className="text-lg font-bold text-[#171717] whitespace-nowrap"
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                >
                  Dev<span className="text-[#2563EB]">Daily</span>
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg hover:bg-[#F5F5F7] text-[#737373]"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                item.active
                  ? "bg-[#171717] text-white"
                  : "text-[#737373] hover:text-[#171717] hover:bg-[#F5F5F7]"
              }`}
            >
              <span className="text-xs font-bold w-5 text-center">{item.icon}</span>
              <AnimatePresence>
                {sidebarOpen && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          ))}
        </nav>

        {/* User */}
        <div className="p-3 border-t border-[#E5E5E5]">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-full bg-[#171717] flex items-center justify-center text-white text-xs font-bold">
              JD
            </div>
            <AnimatePresence>
              {sidebarOpen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="text-sm font-medium text-[#171717]">Jane Dev</div>
                  <div className="text-xs text-[#737373]">Frontend Path</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* Mobile header */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-white border-b border-[#E5E5E5] z-40 px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#171717] flex items-center justify-center">
            <span className="text-white font-bold text-xs">D</span>
          </div>
          <span className="text-base font-bold text-[#171717]">DevDaily</span>
        </Link>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FEF3C7] text-[#D97706] text-xs font-semibold">
            <span className="text-xs">{streak}</span> day streak
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-auto pt-14 md:pt-0">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-10">
          {/* Top bar */}
          <motion.div
            className="hidden md:flex items-center justify-between mb-10"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div>
              <h1 className="text-2xl font-bold text-[#171717]">
                Good morning, Jane
              </h1>
              <p className="text-[#737373] text-sm mt-1">
                You have a new concept waiting for you.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FEF3C7] text-[#D97706] text-sm font-semibold">
                {streak} day streak
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F5F5F7] text-[#171717] text-sm font-semibold">
                {xp.toLocaleString()} XP
              </div>
            </div>
          </motion.div>

          <motion.div
            className="space-y-6"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Today's Concept */}
            <motion.div variants={itemVariants}>
              <Link href="/lesson">
                <div className="relative overflow-hidden rounded-2xl bg-[#171717] p-8 sm:p-10 group cursor-pointer">
                  <div className="relative z-10">
                    <span className="text-[#A3A3A3] text-xs font-medium uppercase tracking-wider">
                      Today&apos;s Concept
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-bold text-white mt-2 mb-2">
                      The Event Loop
                    </h2>
                    <p className="text-[#A3A3A3] text-sm max-w-md mb-6">
                      Understand how JavaScript handles asynchronous operations — the engine that keeps your app responsive.
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-sm">
                      <span className="px-3 py-1 rounded-full bg-white/10 text-[#D4D4D4] text-xs font-medium">
                        Frontend Path
                      </span>
                      <span className="px-3 py-1 rounded-full bg-white/10 text-[#D4D4D4] text-xs font-medium">
                        8 min read
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#16A34A]/20 text-[#4ADE80] text-xs font-medium">
                        Intermediate
                      </span>
                    </div>
                    <div className="mt-6 flex items-center gap-2 text-[#D4D4D4] text-sm font-medium group-hover:gap-3 transition-all">
                      Start Lesson &rarr;
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>

            {/* Stats Row */}
            <motion.div
              variants={itemVariants}
              className="grid grid-cols-2 sm:grid-cols-4 gap-4"
            >
              {[
                { label: "Day Streak", value: streak, color: "#D97706" },
                { label: "Lessons Done", value: lessonsCompleted, color: "#16A34A" },
                { label: "Total XP", value: xp.toLocaleString(), color: "#171717" },
                { label: "Current Rank", value: "Apprentice", color: "#2563EB" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white rounded-2xl p-5 border border-[#E5E5E5]"
                >
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold text-white mb-3"
                    style={{ backgroundColor: stat.color }}
                  >
                    {typeof stat.value === "string" ? stat.value[0] : stat.value}
                  </div>
                  <div className="text-2xl font-bold text-[#171717]">{stat.value}</div>
                  <div className="text-xs text-[#737373] mt-0.5">{stat.label}</div>
                </div>
              ))}
            </motion.div>

            {/* Progress + Upcoming */}
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Path Progress */}
              <motion.div variants={itemVariants} className="bg-white rounded-2xl p-6 sm:p-8 border border-[#E5E5E5]">
                <h3 className="text-lg font-bold text-[#171717] mb-6">Your Path: Frontend</h3>
                <ProgressBar
                  value={8}
                  max={14}
                  showLabel
                  label="Progress"
                  className="mb-8"
                />
                <div className="space-y-3">
                  {["Internet Fundamentals", "Browser Architecture", "HTML & CSS"].map((topic, i) => (
                    <div key={topic} className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        i < 2 ? "bg-[#F0FDF4] text-[#16A34A]" : "bg-[#F5F5F7] text-[#737373]"
                      }`}>
                        {i < 2 ? "\u2713" : `${i + 1}`}
                      </div>
                      <span className={`text-sm ${i < 2 ? "text-[#171717] font-medium" : "text-[#737373]"}`}>
                        {topic}
                      </span>
                    </div>
                  ))}
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-[#171717] text-white flex items-center justify-center text-xs font-bold">
                      &bull;
                    </div>
                    <span className="text-sm font-medium text-[#171717]">DOM & Event Loop</span>
                  </div>
                </div>
              </motion.div>

              {/* Upcoming */}
              <motion.div variants={itemVariants} className="bg-white rounded-2xl p-6 sm:p-8 border border-[#E5E5E5]">
                <h3 className="text-lg font-bold text-[#171717] mb-6">Upcoming</h3>
                <div className="space-y-3">
                  {upcomingConcepts.map((item) => (
                    <div key={item.day} className="flex items-center justify-between p-3 sm:p-4 rounded-xl bg-[#F5F5F7] hover:bg-[#EEEEF0] transition-colors cursor-pointer">
                      <div>
                        <div className="text-sm font-medium text-[#171717]">{item.topic}</div>
                        <div className="text-xs text-[#737373] mt-0.5">{item.day} &middot; {item.time}</div>
                      </div>
                      <span className="text-xs font-medium px-2 py-1 rounded-full bg-[#F5F5F7] text-[#525252] border border-[#E5E5E5]">
                        {item.difficulty}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Recent Activity */}
            <motion.div variants={itemVariants} className="bg-white rounded-2xl p-6 sm:p-8 border border-[#E5E5E5]">
              <h3 className="text-lg font-bold text-[#171717] mb-6">Recent Activity</h3>
              <div className="space-y-0 divide-y divide-[#E5E5E5]">
                {recentActivity.map((item, i) => (
                  <div key={i} className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#F5F5F7] flex items-center justify-center text-xs text-[#737373] font-bold">
                        {item.action.includes("quiz") ? "Q" : item.action.includes("achievement") ? "A" : "L"}
                      </div>
                      <div>
                        <div className="text-sm text-[#171717]">
                          <span className="text-[#737373]">{item.action}</span> {item.topic}
                        </div>
                        <div className="text-xs text-[#737373] mt-0.5">{item.time}</div>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#171717]">+{item.xp} XP</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
