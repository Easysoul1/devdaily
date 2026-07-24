"use client";

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { subDays, eachDayOfInterval } from "date-fns";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { Calendar } from "@/components/ui/Calendar";
import { AppShell } from "@/components/ui/AppShell";
import { PageContainer, StatTile, Skeleton } from "@/components/ui/primitives";
import { pathHex, rankFromXP } from "@/lib/theme";
import {
  BookOpen,
  Flame,
  Zap,
  Trophy,
  Star,
  Brain,
  Gem,
  Crown,
  Shield,
} from "lucide-react";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Star,
  Flame,
  Brain,
  BookOpen,
  Zap,
  Gem,
  Crown,
  Shield,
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
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 90, damping: 17 } },
};

const TABS = ["overview", "achievements", "history"] as const;
type Tab = (typeof TABS)[number];

export default function ProgressPage() {
  const [activeTab, setActiveTab] = useState<Tab>("overview");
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
  const rank = rankFromXP(totalXP);
  const remainingXP = Math.max(nextLevelXP - totalXP, 0);

  const tabSwitcher = (
    <div className="flex items-center gap-1 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface-2)] p-1">
      {TABS.map((tab) => (
        <button
          key={tab}
          onClick={() => setActiveTab(tab)}
          className={`relative rounded-lg px-3.5 py-1.5 text-sm font-medium capitalize transition-colors ${
            activeTab === tab
              ? "text-[var(--color-signal-ink)]"
              : "text-[var(--color-ink-mut)] hover:text-[var(--color-ink)]"
          }`}
        >
          {activeTab === tab && (
            <motion.span
              layoutId="progress-tab"
              className="absolute inset-0 rounded-lg bg-[var(--color-signal)]"
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            />
          )}
          <span className="relative z-10">{tab}</span>
        </button>
      ))}
    </div>
  );

  return (
    <AppShell title="Progress" streak={streakDays} xp={totalXP} action={tabSwitcher}>
      <PageContainer>
        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-28 rounded-[var(--radius-xl)]" />
            ))}
          </div>
        ) : (
          <motion.div
            className="space-y-6"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            key={activeTab}
          >
            {activeTab === "overview" && (
              <>
                <motion.div variants={itemVariants} className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <StatTile label="Total XP" icon={Zap} value={<AnimatedCounter to={totalXP} />} accent="var(--color-path-frontend)" />
                  <StatTile label="Day streak" icon={Flame} value={<AnimatedCounter to={streakDays} />} hint={`longest ${data?.longestStreak ?? 0}`} accent="var(--color-signal)" />
                  <StatTile label="Lessons" icon={BookOpen} value={<AnimatedCounter to={lessonsCompleted} />} accent="var(--color-path-backend)" />
                  <StatTile label="Rank" icon={Trophy} value={<span className="text-2xl">{rank}</span>} accent="var(--color-path-system)" />
                </motion.div>

                <motion.div
                  variants={itemVariants}
                  className="rounded-[var(--radius-xl)] border border-[var(--color-line)] bg-[var(--color-surface)] p-6 sm:p-8"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-display text-lg font-semibold tracking-tight text-[var(--color-ink)]">
                      Rank progress
                    </h3>
                    <span className="rounded-full border border-[var(--color-line)] bg-[var(--color-surface-2)] px-3 py-1 text-xs text-[var(--color-ink-soft)]">
                      {rank}
                    </span>
                  </div>
                  <ProgressBar
                    value={totalXP}
                    max={nextLevelXP}
                    showLabel
                    variant="gradient"
                    label={`${totalXP.toLocaleString()} / ${nextLevelXP.toLocaleString()} XP`}
                  />
                  <p className="tnum mt-3 text-xs text-[var(--color-ink-mut)]">
                    {remainingXP.toLocaleString()} XP until the next rank.
                  </p>
                </motion.div>

                <motion.div
                  variants={itemVariants}
                  className="rounded-[var(--radius-xl)] border border-[var(--color-line)] bg-[var(--color-surface)] p-6 sm:p-8"
                >
                  <h3 className="mb-6 font-display text-lg font-semibold tracking-tight text-[var(--color-ink)]">
                    This week
                  </h3>
                  <div className="flex h-40 items-end justify-between gap-3">
                    {(data?.weeklyXP ?? []).length > 0 ? (
                      data!.weeklyXP.map((day) => {
                        const maxXP = Math.max(...data!.weeklyXP.map((d) => d.xp), 1);
                        const heightPct = (day.xp / maxXP) * 100;
                        return (
                          <div key={day.day} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                            <span className="tnum text-xs text-[var(--color-ink-mut)]">{day.xp}</span>
                            <motion.div
                              className={`w-full rounded-lg ${
                                day.active ? "bg-[var(--color-signal)]" : "bg-[var(--color-surface-3)]"
                              }`}
                              initial={{ height: 0 }}
                              animate={{ height: `${heightPct}%` }}
                              transition={{ duration: 0.6, ease: "easeOut", delay: 0.15 }}
                            />
                            <span
                              className={`text-xs font-medium ${
                                day.active ? "text-[var(--color-signal-hi)]" : "text-[var(--color-ink-faint)]"
                              }`}
                            >
                              {day.day}
                            </span>
                          </div>
                        );
                      })
                    ) : (
                      <div className="w-full text-center text-sm text-[var(--color-ink-mut)]">
                        No XP earned this week yet.
                      </div>
                    )}
                  </div>
                </motion.div>

                <motion.div
                  variants={itemVariants}
                  className="rounded-[var(--radius-xl)] border border-[var(--color-line)] bg-[var(--color-surface)] p-6 sm:p-8"
                >
                  <h3 className="mb-6 font-display text-lg font-semibold tracking-tight text-[var(--color-ink)]">
                    Learning paths
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {(data?.paths ?? []).length > 0 ? (
                      data!.paths.map((path) => {
                        const c = pathHex(path.name);
                        return (
                          <div
                            key={path.name}
                            className="rounded-xl border border-[var(--color-line)] bg-[var(--color-surface-2)] p-5"
                          >
                            <div className="mb-4 flex items-center gap-3">
                              <span
                                className="flex h-10 w-10 items-center justify-center rounded-xl font-mono text-sm font-bold"
                                style={{ background: `color-mix(in oklab, ${c} 18%, transparent)`, color: c }}
                              >
                                {path.name[0]}
                              </span>
                              <div>
                                <div className="text-sm font-medium text-[var(--color-ink)]">{path.name}</div>
                                <div className="tnum text-xs text-[var(--color-ink-mut)]">
                                  {path.completed}/{path.total} concepts
                                </div>
                              </div>
                            </div>
                            <ProgressBar value={path.completed} max={path.total} />
                          </div>
                        );
                      })
                    ) : (
                      <div className="col-span-2 py-8 text-center text-sm text-[var(--color-ink-mut)]">
                        No learning paths yet. Enroll in one from Settings.
                      </div>
                    )}
                  </div>
                </motion.div>
              </>
            )}

            {activeTab === "achievements" && (
              <motion.div variants={itemVariants} className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {(data?.achievements ?? []).map((a) => {
                  const Icon = iconMap[a.icon] || Star;
                  return (
                    <div
                      key={a.id}
                      className={`rounded-[var(--radius-xl)] border p-5 transition-colors ${
                        a.unlocked
                          ? "border-[color-mix(in_oklab,var(--color-signal)_28%,transparent)] bg-[var(--color-surface)]"
                          : "border-[var(--color-line)] bg-[var(--color-surface)] opacity-55 hover:opacity-80"
                      }`}
                    >
                      <span
                        className={`mb-3 flex h-9 w-9 items-center justify-center rounded-xl ${
                          a.unlocked
                            ? "bg-[var(--color-signal)] text-[var(--color-signal-ink)]"
                            : "bg-[var(--color-surface-3)] text-[var(--color-ink-faint)]"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="text-sm font-medium text-[var(--color-ink)]">{a.name}</div>
                      <div className="mt-1 text-xs text-[var(--color-ink-mut)]">{a.desc}</div>
                      {a.unlocked ? (
                        <span className="mt-3 inline-block rounded-full bg-[color-mix(in_oklab,var(--color-signal)_12%,transparent)] px-2 py-0.5 text-xs font-medium text-[var(--color-signal-hi)]">
                          {a.date}
                        </span>
                      ) : a.progress ? (
                        <div className="mt-3 flex items-center gap-2">
                          <span className="tnum text-xs text-[var(--color-ink-faint)]">{a.progress}</span>
                          <div className="h-1 flex-1 overflow-hidden rounded-full bg-[var(--color-surface-3)]">
                            <div
                              className="h-full rounded-full bg-[var(--color-ink-faint)]"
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
                        <span className="mt-3 inline-block text-xs text-[var(--color-ink-faint)]">Locked</span>
                      )}
                    </div>
                  );
                })}
              </motion.div>
            )}

            {activeTab === "history" && (
              <>
                <motion.div
                  variants={itemVariants}
                  className="rounded-[var(--radius-xl)] border border-[var(--color-line)] bg-[var(--color-surface)] p-6 sm:p-8"
                >
                  <h3 className="mb-5 font-display text-lg font-semibold tracking-tight text-[var(--color-ink)]">
                    Recent XP activity
                  </h3>
                  <div className="divide-y divide-[var(--color-line)]">
                    {(data?.recentActivity ?? []).length > 0 ? (
                      data!.recentActivity.map((entry, i) => (
                        <div key={i} className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
                          <div>
                            <div className="text-sm text-[var(--color-ink-soft)]">{entry.action}</div>
                            <div className="mt-0.5 text-xs text-[var(--color-ink-faint)]">{entry.time}</div>
                          </div>
                          <span className="tnum rounded-md border border-[color-mix(in_oklab,var(--color-signal)_28%,transparent)] bg-[color-mix(in_oklab,var(--color-signal)_12%,transparent)] px-2.5 py-1 text-xs font-semibold text-[var(--color-signal-hi)]">
                            +{entry.xp} XP
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="py-8 text-center text-sm text-[var(--color-ink-mut)]">
                        No activity yet. Finish a concept to start the streak.
                      </div>
                    )}
                  </div>
                </motion.div>

                <motion.div
                  variants={itemVariants}
                  className="rounded-[var(--radius-xl)] border border-[var(--color-line)] bg-[var(--color-surface)] p-6 sm:p-8"
                >
                  <h3 className="mb-6 font-display text-lg font-semibold tracking-tight text-[var(--color-ink)]">
                    Streak calendar
                  </h3>
                  <div className="mb-6 flex items-center gap-4">
                    <div className="flex items-center gap-2.5">
                      <Flame className="h-7 w-7 text-[var(--color-signal)]" strokeWidth={1.75} />
                      <div>
                        <div className="tnum font-display text-2xl font-semibold text-[var(--color-ink)]">
                          {streakDays}
                        </div>
                        <div className="text-xs text-[var(--color-ink-mut)]">day streak</div>
                      </div>
                    </div>
                    <div className="h-12 w-px bg-[var(--color-line)]" />
                    <div className="tnum text-xs leading-relaxed text-[var(--color-ink-mut)]">
                      Best streak: {data?.longestStreak ?? 0} days
                      <br />
                      Total active days: {data?.streakDates?.length ?? 0}
                    </div>
                  </div>
                  <Calendar size="lg" markedDates={streakDates} />
                </motion.div>
              </>
            )}
          </motion.div>
        )}
      </PageContainer>
    </AppShell>
  );
}