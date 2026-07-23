"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import Link from "next/link";
import { ProgressBar } from "@/components/ui/ProgressBar";
import {
  LayoutDashboard,
  BookOpen,
  TrendingUp,
  Share2,
  Settings,
  GraduationCap,
  Flame,
  BookCheck,
  Zap,
  Trophy,
  RotateCcw,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard", active: true },
  { label: "Today's Lesson", icon: BookOpen, href: "/lesson", active: false },
  { label: "Trending", icon: Zap, href: "/trending", active: false },
  { label: "Progress", icon: TrendingUp, href: "/progress", active: false },
  { label: "Review", icon: RotateCcw, href: "/review", active: false },
  { label: "Knowledge Graph", icon: Share2, href: "/knowledge-graph", active: false },
  { label: "Settings", icon: Settings, href: "/settings", active: false },
];

interface ProgressData {
  totalXP: number;
  currentStreak: number;
  longestStreak: number;
  weeklyXP: { day: string; xp: number; active: boolean }[];
  paths: { name: string; completed: number; total: number; color: string }[];
  recentActivity: { action: string; xp: number; time: string }[];
  enrolledPathIds: string[];
  achievements: { id: string; name: string; desc: string; icon: string; unlocked: boolean; date: string }[];
  streakDates: string[];
}

interface KGNode {
  id: string;
  label: string;
  path: string;
  completed: boolean;
  connections: string[];
}

interface KGData {
  nodes: KGNode[];
  edges: { from: string; to: string }[];
}

const rankFromXP = (xp: number): string => {
  if (xp >= 10000) return "Master";
  if (xp >= 5000) return "Expert";
  if (xp >= 2000) return "Apprentice";
  if (xp >= 500) return "Learner";
  return "Beginner";
};

function AnimatedCounter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const [displayed, setDisplayed] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const duration = 1000;
    const steps = 30;
    const increment = value / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setDisplayed(value);
        clearInterval(timer);
      } else {
        setDisplayed(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [isInView, value]);

  return (
    <span ref={ref}>
      {isInView ? displayed.toLocaleString() : "0"}{suffix}
    </span>
  );
}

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

export default function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [data, setData] = useState<ProgressData | null>(null);
  const [kgData, setKgData] = useState<KGData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/progress").then((r) => r.json()),
      fetch("/api/knowledge-graph").then((r) => r.json()),
    ])
      .then(([progress, kg]: [ProgressData, KGData]) => {
        setData(progress);
        setKgData(kg);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const streak = data?.currentStreak ?? 0;
  const xp = data?.totalXP ?? 0;
  const lessonsCompleted = data?.paths.reduce((sum, p) => sum + p.completed, 0) ?? 0;
  const rank = rankFromXP(xp);

  // Next up: uncompleted concepts from knowledge graph
  const upcomingConcepts = kgData?.nodes
    .filter((n) => !n.completed)
    .slice(0, 4)
    .map((n, i) => ({
      day: i === 0 ? "Next" : `Day ${i + 2}`,
      topic: n.label,
      time: "10 min",
      difficulty: "Intermediate" as string,
    })) ?? [];

  // First uncompleted concept for hero
  const nextConcept = kgData?.nodes.find((n) => !n.completed);
  const nextPath = data?.paths[0];

  return (
    <div className="min-h-screen bg-[#08090e] flex">
      {/* ── Sidebar ── */}
      <motion.aside
        className="hidden md:flex flex-col bg-[#0f1117]/80 backdrop-blur-sm border-r border-[#1e2030]"
        animate={{ width: sidebarOpen ? 240 : 72 }}
        transition={{ type: "spring", stiffness: 200, damping: 25 }}
      >
        {/* Logo */}
        <div className="flex items-center justify-between p-4 h-16 border-b border-[#1e2030]">
          <Link href="/" className="flex items-center gap-2 overflow-hidden">
            <div className="w-8 h-8 min-w-[32px] rounded-lg bg-gradient-to-br from-[#6366F1] to-[#818cf8] flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <AnimatePresence>
              {sidebarOpen && (
                <motion.span
                  className="text-lg font-bold text-[#f1f5f9] whitespace-nowrap"
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                >
                  Dev<span className="text-[#6366F1]">Daily</span>
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg hover:bg-[#1e2030] text-[#64748b] transition-colors"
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
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                item.active
                  ? "bg-gradient-to-r from-[#6366F1]/20 to-transparent text-[#818cf8] border border-[#6366F1]/20"
                  : "text-[#64748b] hover:text-[#e2e8f0] hover:bg-[#1e2030]/50"
              }`}
            >
              <item.icon className={`w-4 h-4 ${item.active ? "text-[#818cf8]" : "text-[#475569]"}`} />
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
        <div className="p-3 border-t border-[#1e2030]">
            <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#6366F1] to-[#4f46e5] flex items-center justify-center text-white text-xs font-bold shadow-lg shadow-indigo-500/20">
              U
            </div>
            <AnimatePresence>
              {sidebarOpen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="text-sm font-medium text-[#e2e8f0]">Learner</div>
                  <div className="text-xs text-[#64748b]">{rank} Rank</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.aside>

      {/* ── Mobile header ── */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-[#0f1117]/90 backdrop-blur-md border-b border-[#1e2030] z-40 px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#6366F1] to-[#818cf8] flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <GraduationCap className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-base font-bold text-[#f1f5f9]">
            Dev<span className="text-[#6366F1]">Daily</span>
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#6366F1]/10 text-[#818cf8] text-xs font-semibold border border-[#6366F1]/20">
            <span className="text-xs">{streak}</span> day streak
          </div>
        </div>
      </div>

      {/* ── Main content ── */}
      <div className="flex-1 overflow-auto pt-14 md:pt-0">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-10">
          {/* Top bar */}
          <motion.div
            className="hidden md:flex items-center justify-between mb-10"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#f1f5f9] tracking-tight">
                Dashboard
              </h1>
              <p className="text-[#64748b] text-sm mt-1">
                {loading ? "Loading..." : `${lessonsCompleted} lessons completed · ${rank} rank`}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#6366F1]/10 text-[#818cf8] text-sm font-semibold border border-[#6366F1]/20">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {streak} day streak
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1e2030] text-[#94a3b8] text-sm font-semibold border border-[#1e2030]">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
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
            {/* ── Today's Concept Hero ── */}
            <motion.div variants={itemVariants}>
              <Link href="/lesson" className="block group">
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#11131a] to-[#161a25] p-[1px]">
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#6366F1]/40 via-transparent to-[#818cf8]/20 opacity-60 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="relative z-10 rounded-2xl bg-[#11131a] p-8 sm:p-10 h-full">
                    <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay pointer-events-none rounded-2xl"
                      style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
                      }}
                    />
                    <div className="relative z-10">
                      <div className="absolute -top-20 -right-20 w-40 h-40 bg-[#6366F1]/10 rounded-full blur-3xl pointer-events-none" />
                      <span className="text-[#6366F1] text-xs font-semibold uppercase tracking-[0.2em]">
                        Next Concept
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-bold text-[#f1f5f9] mt-3 mb-3 tracking-tight">
                        {loading ? "Loading..." : nextConcept?.label ?? "All concepts completed!"}
                      </h2>
                      <p className="text-[#94a3b8] text-sm max-w-md mb-6 leading-relaxed">
                        {loading ? "" : nextConcept ? "Continue your learning journey with the next concept in your path." : "Great work! You've completed all available concepts."}
                      </p>
                      <div className="flex flex-wrap items-center gap-3">
                        {nextPath && (
                          <span className="px-3 py-1 rounded-full bg-[#6366F1]/10 text-[#a5b4fc] text-xs font-medium border border-[#6366F1]/20">
                            {nextPath.name} Path
                          </span>
                        )}
                        <span className="px-3 py-1 rounded-full bg-[#1e2030] text-[#94a3b8] text-xs font-medium">
                          10 min read
                        </span>
                        <span className="px-3 py-1 rounded-full bg-[#22c55e]/10 text-[#4ade80] text-xs font-medium border border-[#22c55e]/20">
                          Intermediate
                        </span>
                      </div>
                      <div className="mt-6 flex items-center gap-2 text-[#818cf8] text-sm font-medium group-hover:gap-4 transition-all duration-300">
                        <span>Start Lesson</span>
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>

            {/* ── Stats Row ── */}
            <motion.div
              variants={itemVariants}
              className="grid grid-cols-2 sm:grid-cols-4 gap-4"
            >
              {[
                { label: "Day Streak", value: streak, icon: Flame, color: "#f59e0b" },
                { label: "Lessons Done", value: lessonsCompleted, icon: BookCheck, color: "#22c55e" },
                { label: "Total XP", value: xp, icon: Zap, color: "#6366F1" },
                { label: "Current Rank", value: rank, icon: Trophy, color: "#06b6d4" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="group relative bg-[#11131a] rounded-2xl p-5 border border-[#1e2030] hover:border-[#6366F1]/30 transition-all duration-300"
                >
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-white mb-3 bg-gradient-to-br shadow-lg"
                    style={{
                      background: `linear-gradient(135deg, ${stat.color}, ${stat.color}dd)`,
                      boxShadow: `0 4px 12px ${stat.color}33`,
                    }}
                  >
                    <stat.icon className="w-4 h-4" />
                  </div>
                  <div className="text-2xl font-bold text-[#f1f5f9]">
                    {typeof stat.value === "string" ? (
                      stat.value
                    ) : (
                      <AnimatedCounter value={stat.value} />
                    )}
                  </div>
                  <div className="text-xs text-[#64748b] mt-0.5 font-medium">{stat.label}</div>
                </div>
              ))}
            </motion.div>

            {/* ── Progress + Upcoming ── */}
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Path Progress */}
              <motion.div variants={itemVariants} className="bg-[#11131a] rounded-2xl p-6 sm:p-8 border border-[#1e2030]">
                <h3 className="text-lg font-bold text-[#f1f5f9] mb-6 tracking-tight">
                  {data?.paths[0] ? `${data.paths[0].name} Path` : "Path Progress"}
                </h3>
                {data?.paths[0] ? (
                  <>
                    <ProgressBar
                      value={data.paths[0].completed}
                      max={data.paths[0].total}
                      showLabel
                      label={`${data.paths[0].completed}/${data.paths[0].total}`}
                      className="mb-8"
                    />
                    <div className="space-y-3">
                      {kgData?.nodes
                        .filter((n) => n.path === data.paths[0].name || true)
                        .slice(0, 4)
                        .map((node, i) => (
                          <div key={node.id} className="flex items-center gap-3">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                              node.completed
                                ? "bg-gradient-to-br from-[#6366F1] to-[#818cf8] text-white shadow-lg shadow-indigo-500/20"
                                : "bg-[#1e2030] text-[#475569]"
                            }`}>
                              {node.completed ? (
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                              ) : (
                                <span>{i + 1}</span>
                              )}
                            </div>
                            <span className={`text-sm ${node.completed ? "text-[#e2e8f0] font-medium" : "text-[#64748b]"}`}>
                              {node.label}
                            </span>
                          </div>
                        ))}
                      {!loading && upcomingConcepts.length > 0 && (
                        <div className="flex items-center gap-3">
                          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#6366F1] to-[#818cf8] text-white flex items-center justify-center text-[10px] font-bold shadow-lg shadow-indigo-500/20 pulse-dot">
                            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                              <circle cx="12" cy="12" r="4" />
                            </svg>
                          </div>
                          <span className="text-sm font-medium text-[#f1f5f9]">{upcomingConcepts[0].topic}</span>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <p className="text-[#64748b] text-sm">No paths available. Enroll in a path from Settings.</p>
                )}
              </motion.div>

              {/* Upcoming */}
              <motion.div variants={itemVariants} className="bg-[#11131a] rounded-2xl p-6 sm:p-8 border border-[#1e2030]">
                <h3 className="text-lg font-bold text-[#f1f5f9] mb-6 tracking-tight">Upcoming</h3>
                <div className="space-y-3">
                  {upcomingConcepts.map((item) => (
                    <div
                      key={item.day}
                      className="flex items-center justify-between p-3 sm:p-4 rounded-xl bg-[#161a25] hover:bg-[#1a1f2e] border border-[#1e2030] hover:border-[#6366F1]/20 transition-all duration-200 cursor-pointer group"
                    >
                      <div>
                        <div className="text-sm font-medium text-[#e2e8f0] group-hover:text-[#818cf8] transition-colors">{item.topic}</div>
                        <div className="text-xs text-[#64748b] mt-0.5">{item.day} &middot; {item.time}</div>
                      </div>
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${
                        item.difficulty === "Advanced"
                          ? "bg-[#f59e0b]/10 text-[#fbbf24] border-[#f59e0b]/20"
                          : "bg-[#6366F1]/10 text-[#a5b4fc] border-[#6366F1]/20"
                      }`}>
                        {item.difficulty}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* ── Recent Activity ── */}
            <motion.div variants={itemVariants} className="bg-[#11131a] rounded-2xl p-6 sm:p-8 border border-[#1e2030]">
              <h3 className="text-lg font-bold text-[#f1f5f9] mb-6 tracking-tight">Recent Activity</h3>
              <div className="space-y-0 divide-y divide-[#1e2030]">
                {(data?.recentActivity ?? []).length > 0 ? (
                  data!.recentActivity.map((item, i) => (
                    <div key={i} className="flex items-center justify-between py-4 first:pt-0 last:pb-0 group">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#161a25] border border-[#1e2030] flex items-center justify-center text-xs text-[#64748b] font-bold group-hover:border-[#6366F1]/30 transition-colors">
                          <svg className="w-4 h-4 text-[#4ade80]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                          </svg>
                        </div>
                        <div>
                          <div className="text-sm text-[#e2e8f0]">{item.action}</div>
                          <div className="text-xs text-[#475569] mt-0.5">{item.time}</div>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-[#818cf8] bg-[#6366F1]/10 px-2.5 py-1 rounded-full">
                        +{item.xp} XP
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="py-4 text-sm text-[#64748b] text-center">
                    {loading ? "Loading..." : "No recent activity. Start learning!"}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
