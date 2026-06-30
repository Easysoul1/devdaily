"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { subDays, eachDayOfInterval } from "date-fns";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { Calendar } from "@/components/ui/Calendar";
import {
  LayoutDashboard,
  BookOpen,
  TrendingUp,
  Share2,
  Settings,
  GraduationCap,
  Flame,
  Zap,
  Trophy,
  Star,
  Brain,
  Gem,
  Crown,
  Shield,
  Loader2,
} from "lucide-react";

const navItems = [
  { label: "Dashboard",  icon: LayoutDashboard, href: "/dashboard",  active: false },
  { label: "Today's Lesson", icon: BookOpen, href: "/lesson", active: false },
  { label: "Progress",   icon: TrendingUp, href: "/progress",  active: true },
  { label: "Knowledge Graph", icon: Share2, href: "/knowledge-graph", active: false },
  { label: "Settings",   icon: Settings, href: "/settings",  active: false },
];

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Star, Flame, Brain, BookOpen, Zap, Gem, Crown, Shield,
};

interface ProgressData {
  totalXP: number;
  currentStreak: number;
  longestStreak: number;
  weeklyXP: { day: string; xp: number; active: boolean }[];
  paths: { name: string; completed: number; total: number; color: string }[];
  recentActivity: { action: string; xp: number; time: string }[];
  enrolledPathIds: string[];
  achievements: {
    id: string;
    name: string;
    desc: string;
    icon: string;
    xpReward: number;
    unlocked: boolean;
    date?: string;
    progress?: string;
  }[];
  streakDates: string[];
  lessonsCompleted: number;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
} as const;

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 80, damping: 15 } },
};

export default function ProgressPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "achievements" | "history">("overview");
  const [data, setData] = useState<ProgressData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/progress")
      .then((r) => r.json())
      .then((d: ProgressData) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const streakDays = data?.currentStreak ?? 0;
  const streakDates = useMemo(() => {
    if (data?.streakDates) {
      return data.streakDates.map((d) => new Date(d));
    }
    const today = new Date();
    const start = subDays(today, Math.max(streakDays - 1, 0));
    return eachDayOfInterval({ start, end: today });
  }, [data, streakDays]);

  const totalXP = data?.totalXP ?? 0;
  const nextLevelXP = 4000;
  const lessonsCompleted = data?.lessonsCompleted ?? 0;
  const rank = totalXP >= 5000 ? "Expert" : totalXP >= 2000 ? "Apprentice" : totalXP >= 500 ? "Learner" : "Beginner";

  if (loading) {
    return (
      <div className="min-h-screen bg-[#08090e] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#6366F1] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#08090e] flex">
      <motion.aside
        className="hidden md:flex flex-col bg-[#0f1117]/80 backdrop-blur-sm border-r border-[#1e2030]"
        animate={{ width: sidebarOpen ? 240 : 72 }}
        transition={{ type: "spring", stiffness: 200, damping: 25 }}
      >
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
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-[#1e2030]">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#6366F1] to-[#4f46e5] flex items-center justify-center text-white text-xs font-bold shadow-lg shadow-indigo-500/20">
              U
            </div>
            <AnimatePresence>
              {sidebarOpen && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="overflow-hidden">
                  <div className="text-sm font-medium text-[#e2e8f0]">Learner</div>
                  <div className="text-xs text-[#64748b]">{rank} Rank</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.aside>

      <div className="md:hidden fixed top-0 left-0 right-0 bg-[#0f1117]/90 backdrop-blur-md border-b border-[#1e2030] z-40 px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#6366F1] to-[#818cf8] flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <GraduationCap className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-base font-bold text-[#f1f5f9]">Dev<span className="text-[#6366F1]">Daily</span></span>
        </Link>
        <button
          onClick={() => setActiveTab("overview")}
          className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#6366F1]/10 text-[#818cf8] text-xs font-semibold border border-[#6366F1]/20"
        >
          <AnimatedCounter to={totalXP} /> XP
        </button>
      </div>

      <div className="flex-1 overflow-auto pt-14 md:pt-0">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-10">
          <motion.div
            className="hidden md:flex items-center justify-between mb-8"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#f1f5f9] tracking-tight">Progress</h1>
              <p className="text-[#64748b] text-sm mt-1">
                Track your learning journey, achievements, and XP growth.
              </p>
            </div>
            <div className="flex items-center gap-2 bg-[#11131a] p-1 rounded-xl border border-[#1e2030]">
              {(["overview", "achievements", "history"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    activeTab === tab
                      ? "bg-[#6366F1] text-white shadow-lg shadow-indigo-500/30"
                      : "text-[#64748b] hover:text-[#e2e8f0]"
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </motion.div>

          <motion.div
            className="space-y-6"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            key={activeTab}
          >
            {activeTab === "overview" && (
              <>
                <motion.div variants={itemVariants} className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { label: "Total XP",      value: totalXP,        icon: Zap,    color: "#6366F1" },
                    { label: "Day Streak",    value: streakDays,     icon: Flame,  color: "#f59e0b" },
                    { label: "Lessons Done",  value: lessonsCompleted, icon: BookOpen, color: "#22c55e" },
                    { label: "Current Rank",  value: rank,           icon: Trophy, color: "#06b6d4" },
                  ].map((stat) => (
                    <div key={stat.label} className="bg-[#11131a] rounded-2xl p-5 border border-[#1e2030] hover:border-[#6366F1]/30 transition-all duration-300">
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-base mb-3 bg-gradient-to-br shadow-lg"
                        style={{
                          background: `linear-gradient(135deg, ${stat.color}, ${stat.color}dd)`,
                          boxShadow: `0 4px 12px ${stat.color}33`,
                        }}
                      >
                        <stat.icon className="w-4 h-4 text-white" />
                      </div>
                      <div className="text-2xl font-bold text-[#f1f5f9]">
                        {typeof stat.value === "number" ? (
                          <AnimatedCounter to={stat.value} />
                        ) : (
                          stat.value
                        )}
                      </div>
                      <div className="text-xs text-[#64748b] mt-0.5 font-medium">{stat.label}</div>
                    </div>
                  ))}
                </motion.div>

                <motion.div variants={itemVariants} className="bg-[#11131a] rounded-2xl p-6 sm:p-8 border border-[#1e2030]">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-bold text-[#f1f5f9] tracking-tight">Level Progress</h3>
                    <span className="text-xs text-[#64748b] bg-[#161a25] px-3 py-1 rounded-full border border-[#1e2030]">
                      {rank}
                    </span>
                  </div>
                  <ProgressBar value={totalXP} max={nextLevelXP} showLabel label={`${totalXP.toLocaleString()} / ${nextLevelXP.toLocaleString()} XP`} className="mb-2" />
                  <p className="text-xs text-[#64748b] mt-3">
                    {nextLevelXP - totalXP} XP until next rank &mdash; <span className="text-[#818cf8]">Journeyman</span>
                  </p>
                </motion.div>

                <motion.div variants={itemVariants} className="bg-[#11131a] rounded-2xl p-6 sm:p-8 border border-[#1e2030]">
                  <h3 className="text-lg font-bold text-[#f1f5f9] mb-6 tracking-tight">This Week</h3>
                  <div className="flex items-end justify-between gap-3 h-40">
                    {(data?.weeklyXP ?? []).length > 0 ? (
                      (data!.weeklyXP).map((day) => {
                        const maxXP = Math.max(...data!.weeklyXP.map((d) => d.xp), 1);
                        const heightPct = (day.xp / maxXP) * 100;
                        return (
                          <div key={day.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                            <span className="text-xs text-[#64748b] font-medium">{day.xp}</span>
                            <motion.div
                              className={`w-full rounded-lg transition-colors ${
                                day.active
                                  ? "bg-gradient-to-t from-[#6366F1] to-[#818cf8] shadow-lg shadow-indigo-500/30"
                                  : "bg-[#1e2030]"
                              }`}
                              initial={{ height: 0 }}
                              animate={{ height: `${heightPct}%` }}
                              transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
                            />
                            <span className={`text-xs font-medium ${day.active ? "text-[#818cf8]" : "text-[#475569]"}`}>
                              {day.day}
                            </span>
                          </div>
                        );
                      })
                    ) : (
                      <div className="w-full text-center text-sm text-[#64748b]">No XP earned this week yet.</div>
                    )}
                  </div>
                </motion.div>

                <motion.div variants={itemVariants} className="bg-[#11131a] rounded-2xl p-6 sm:p-8 border border-[#1e2030]">
                  <h3 className="text-lg font-bold text-[#f1f5f9] mb-6 tracking-tight">Learning Paths</h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {(data?.paths ?? []).length > 0 ? (
                      data!.paths.map((path) => (
                        <div key={path.name} className="bg-[#161a25] rounded-xl p-5 border border-[#1e2030] hover:border-[#6366F1]/20 transition-all">
                          <div className="flex items-center gap-3 mb-4">
                            <div
                              className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold shadow-lg"
                              style={{
                                background: `linear-gradient(135deg, ${path.color}, ${path.color}dd)`,
                                boxShadow: `0 4px 12px ${path.color}33`,
                              }}
                            >
                              {path.name[0]}
                            </div>
                            <div>
                              <div className="text-sm font-semibold text-[#e2e8f0]">{path.name}</div>
                              <div className="text-xs text-[#64748b]">{path.completed}/{path.total} concepts</div>
                            </div>
                          </div>
                          <ProgressBar value={path.completed} max={path.total} />
                        </div>
                      ))
                    ) : (
                      <div className="col-span-2 text-sm text-[#64748b] text-center py-8">
                        No learning paths found. Enroll in one from Settings.
                      </div>
                    )}
                  </div>
                </motion.div>
              </>
            )}

            {activeTab === "achievements" && (
              <>
                <motion.div variants={itemVariants} className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {(data?.achievements ?? []).map((a) => {
                    const Icon = iconMap[a.icon] || Star;
                    return (
                      <div
                        key={a.id}
                        className={`bg-[#11131a] rounded-2xl p-5 border transition-all duration-300 ${
                          a.unlocked
                            ? "border-[#6366F1]/30 hover:border-[#6366F1]/60"
                            : "border-[#1e2030] opacity-50 hover:opacity-70"
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center mb-3 ${a.unlocked ? "bg-gradient-to-br from-[#6366F1] to-[#818cf8] shadow-lg shadow-indigo-500/20" : "bg-[#1e2030]"}`}>
                          <Icon className={`w-4 h-4 ${a.unlocked ? "text-white" : "text-[#475569]"}`} />
                        </div>
                        <div className="text-sm font-semibold text-[#e2e8f0] mb-1">{a.name}</div>
                        <div className="text-xs text-[#64748b] mb-3">{a.desc}</div>
                        {a.unlocked ? (
                          <span className="text-xs font-medium text-[#22c55e] bg-[#22c55e]/10 px-2 py-0.5 rounded-full">
                            {a.date}
                          </span>
                        ) : a.progress ? (
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-[#475569]">{a.progress}</span>
                            <div className="flex-1 h-1 bg-[#1e2030] rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#475569] rounded-full"
                                style={{
                                  width: (() => {
                                    const [num, den] = a.progress!.split("/");
                                    return `${(parseInt(num) / parseInt(den)) * 100}%`;
                                  })(),
                                }}
                              />
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-[#475569]">Locked</span>
                        )}
                      </div>
                    );
                  })}
                </motion.div>
              </>
            )}

            {activeTab === "history" && (
              <>
                <motion.div variants={itemVariants} className="bg-[#11131a] rounded-2xl p-6 sm:p-8 border border-[#1e2030]">
                  <h3 className="text-lg font-bold text-[#f1f5f9] mb-6 tracking-tight">Recent XP Activity</h3>
                  <div className="space-y-0 divide-y divide-[#1e2030]">
                    {(data?.recentActivity ?? []).length > 0 ? (
                      data!.recentActivity.map((entry, i) => (
                        <div key={i} className="flex items-center justify-between py-4 first:pt-0 last:pb-0 group">
                          <div>
                            <div className="text-sm text-[#e2e8f0]">{entry.action}</div>
                            <div className="text-xs text-[#475569] mt-0.5">{entry.time}</div>
                          </div>
                          <span className="text-xs font-semibold text-[#22c55e] bg-[#22c55e]/10 px-2.5 py-1 rounded-full">
                            +{entry.xp} XP
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="py-8 text-sm text-[#64748b] text-center">No recent activity. Start learning!</div>
                    )}
                  </div>
                </motion.div>

                <motion.div variants={itemVariants} className="bg-[#11131a] rounded-2xl p-6 sm:p-8 border border-[#1e2030]">
                  <h3 className="text-lg font-bold text-[#f1f5f9] mb-6 tracking-tight">Streak Calendar</h3>
                  <div className="flex items-center gap-4 mb-6">
                    <div className="flex items-center gap-2">
                      <Flame className="w-7 h-7 text-[#f59e0b]" />
                      <div>
                        <div className="text-2xl font-bold text-[#f1f5f9]">{streakDays}</div>
                        <div className="text-xs text-[#64748b]">day streak</div>
                      </div>
                    </div>
                    <div className="h-12 w-px bg-[#1e2030]" />
                    <div className="text-xs text-[#64748b] leading-relaxed">
                      Best streak: {data?.longestStreak ?? 0} days<br />
                      Total active days: {data?.streakDates?.length ?? 0}
                    </div>
                  </div>
                  <Calendar size="lg" markedDates={streakDates} />
                </motion.div>
              </>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
