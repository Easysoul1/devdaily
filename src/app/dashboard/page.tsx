"use client";

import { useState, useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Flame, BookCheck, Zap, Trophy, Circle, Sparkles } from "lucide-react";
import { AppShell } from "@/components/ui/AppShell";
import { PageContainer, StatTile, EmptyState, Skeleton } from "@/components/ui/primitives";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { rankFromXP, pathHex } from "@/lib/theme";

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

function AnimatedCounter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const [displayed, setDisplayed] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const duration = 900;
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
      {isInView ? displayed.toLocaleString() : "0"}
      {suffix}
    </span>
  );
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.07 } },
} as const;

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 90, damping: 17 },
  },
};

export default function DashboardPage() {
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

  const upcomingConcepts =
    kgData?.nodes
      .filter((n) => !n.completed)
      .slice(0, 4)
      .map((n, i) => ({
        day: i === 0 ? "Next" : `In ${i + 1} days`,
        topic: n.label,
        path: n.path,
        time: "10 min",
      })) ?? [];

  const nextConcept = kgData?.nodes.find((n) => !n.completed);
  const nextPath = data?.paths[0];
  const accent = pathHex(nextPath?.name);

  return (
    <AppShell title="Dashboard" streak={streak} xp={xp}>
      <PageContainer>
        <motion.div
          className="space-y-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* ── Today's concept hero ── */}
          <motion.div variants={itemVariants}>
            <Link href="/lesson" className="group block">
              <div className="ring-grad overflow-hidden p-[1px]">
                <div className="dotgrid relative overflow-hidden rounded-[calc(var(--radius-2xl)-1px)] bg-[var(--color-surface)] p-8 sm:p-10">
                  <div
                    className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-[0.12] blur-3xl transition-opacity duration-500 group-hover:opacity-25"
                    style={{ background: accent }}
                  />
                  <div className="relative">
                    <span className="eyebrow" style={{ color: accent }}>
                      {loading ? "loading your desk" : nextConcept ? "next concept" : "you're all caught up"}
                    </span>
                    <h2 className="display-tight mt-3 max-w-xl font-display text-3xl font-semibold text-[var(--color-ink)] sm:text-[2.15rem]">
                      {loading ? (
                        <Skeleton className="h-9 w-72" />
                      ) : (
                        nextConcept?.label ?? "Every concept in your path is done."
                      )}
                    </h2>
                    <p className="prose-mut mt-3 max-w-md text-[15px]">
                      {loading
                        ? ""
                        : nextConcept
                        ? "Ten focused minutes. Read the why, see where it breaks in production, then prove it with five questions."
                        : "Nothing queued today. Enroll in another path to keep the streak alive."}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center gap-2.5">
                      {nextPath && (
                        <span
                          className="inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-xs font-medium"
                          style={{
                            color: accent,
                            borderColor: `color-mix(in oklab, ${accent} 30%, transparent)`,
                            background: `color-mix(in oklab, ${accent} 10%, transparent)`,
                          }}
                        >
                          <span className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} />
                          {nextPath.name}
                        </span>
                      )}
                      <span className="rounded-md border border-[var(--color-line)] bg-[var(--color-surface-2)] px-2.5 py-1 text-xs font-medium text-[var(--color-ink-soft)]">
                        10 min read
                      </span>
                    </div>
                    <span className="mt-7 inline-flex items-center gap-2 font-medium text-[var(--color-signal)] transition-all duration-300 group-hover:gap-3">
                      {nextConcept ? "Start lesson" : "Review a path"}
                      <ArrowRight className="h-4 w-4" strokeWidth={2} />
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>

          {/* ── Stat tiles ── */}
          <motion.div variants={itemVariants} className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatTile
              label="Day streak"
              icon={Flame}
              value={<AnimatedCounter value={streak} />}
              hint={data ? `longest ${data.longestStreak}` : undefined}
              accent="var(--color-signal)"
            />
            <StatTile
              label="Lessons"
              icon={BookCheck}
              value={<AnimatedCounter value={lessonsCompleted} />}
              accent="var(--color-path-backend)"
            />
            <StatTile
              label="Total XP"
              icon={Zap}
              value={<AnimatedCounter value={xp} />}
              accent="var(--color-path-frontend)"
            />
            <StatTile
              label="Rank"
              icon={Trophy}
              value={<span className="text-2xl">{rank}</span>}
              accent="var(--color-path-system)"
            />
          </motion.div>
          {/* ── Path progress + upcoming ── */}
          <div className="grid gap-6 lg:grid-cols-2">
            <motion.div
              variants={itemVariants}
              className="rounded-[var(--radius-xl)] border border-[var(--color-line)] bg-[var(--color-surface)] p-6 sm:p-8"
            >
              <h3 className="font-display text-lg font-semibold tracking-tight text-[var(--color-ink)]">
                {data?.paths[0] ? `${data.paths[0].name}` : "Path progress"}
              </h3>
              {loading ? (
                <div className="mt-6 space-y-4">
                  <Skeleton className="h-2.5 w-full" />
                  {[0, 1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-5 w-3/4" />
                  ))}
                </div>
              ) : data?.paths[0] ? (
                <>
                  <ProgressBar
                    value={data.paths[0].completed}
                    max={data.paths[0].total}
                    showLabel
                    variant="gradient"
                    label={`${data.paths[0].completed}/${data.paths[0].total} concepts`}
                    className="mb-7 mt-6"
                  />
                  <div className="space-y-3">
                    {kgData?.nodes.slice(0, 5).map((node, i) => (
                      <div key={node.id} className="flex items-center gap-3">
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-colors ${
                            node.completed
                              ? "bg-[var(--color-signal)] text-[var(--color-signal-ink)]"
                              : "border border-[var(--color-line-strong)] text-[var(--color-ink-mut)]"
                          }`}
                        >
                          {node.completed ? (
                            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          ) : (
                            <span className="tnum">{i + 1}</span>
                          )}
                        </span>
                        <span
                          className={`text-sm ${
                            node.completed
                              ? "font-medium text-[var(--color-ink-soft)]"
                              : "text-[var(--color-ink-mut)]"
                          }`}
                        >
                          {node.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="mt-6 text-sm text-[var(--color-ink-mut)]">
                  No paths yet. Enroll in one from Settings to start receiving daily concepts.
                </p>
              )}
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="rounded-[var(--radius-xl)] border border-[var(--color-line)] bg-[var(--color-surface)] p-6 sm:p-8"
            >
              <h3 className="font-display text-lg font-semibold tracking-tight text-[var(--color-ink)]">
                Coming up
              </h3>
              {loading ? (
                <div className="mt-6 space-y-3">
                  {[0, 1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full rounded-xl" />
                  ))}
                </div>
              ) : upcomingConcepts.length > 0 ? (
                <div className="mt-6 space-y-3">
                  {upcomingConcepts.map((item) => (
                    <div
                      key={item.topic}
                      className="group flex items-center justify-between rounded-xl border border-[var(--color-line)] bg-[var(--color-surface-2)] p-4 transition-colors duration-200 hover:border-[var(--color-line-strong)]"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-[var(--color-ink-soft)] transition-colors group-hover:text-[var(--color-ink)]">
                          {item.topic}
                        </div>
                        <div className="mt-0.5 text-xs text-[var(--color-ink-mut)]">
                          {item.day} · {item.time}
                        </div>
                      </div>
                      <span
                        className="ml-3 inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium"
                        style={{
                          color: pathHex(item.path),
                          borderColor: `color-mix(in oklab, ${pathHex(item.path)} 30%, transparent)`,
                          background: `color-mix(in oklab, ${pathHex(item.path)} 10%, transparent)`,
                        }}
                      >
                        <Circle className="h-2 w-2" fill="currentColor" />
                        {item.path}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-6">
                  <EmptyState
                    icon={Sparkles}
                    title="Nothing queued"
                    description="You've cleared the runway. Enroll in another path to line up more concepts."
                  />
                </div>
              )}
            </motion.div>
          </div>

          {/* ── Recent activity ── */}
          <motion.div
            variants={itemVariants}
            className="rounded-[var(--radius-xl)] border border-[var(--color-line)] bg-[var(--color-surface)] p-6 sm:p-8"
          >
            <h3 className="font-display text-lg font-semibold tracking-tight text-[var(--color-ink)]">
              Recent activity
            </h3>
            <div className="mt-4 divide-y divide-[var(--color-line)]">
              {loading ? (
                [0, 1, 2].map((i) => <Skeleton key={i} className="my-4 h-6 w-full" />)
              ) : (data?.recentActivity ?? []).length > 0 ? (
                data!.recentActivity.map((item, i) => (
                  <div key={i} className="flex items-center justify-between py-4 first:pt-2 last:pb-0">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--color-line)] bg-[var(--color-surface-2)] text-[var(--color-signal)]">
                        <BookCheck className="h-4 w-4" strokeWidth={1.75} />
                      </span>
                      <div>
                        <div className="text-sm text-[var(--color-ink-soft)]">{item.action}</div>
                        <div className="mt-0.5 text-xs text-[var(--color-ink-faint)]">{item.time}</div>
                      </div>
                    </div>
                    <span className="tnum rounded-md border border-[color-mix(in_oklab,var(--color-signal)_28%,transparent)] bg-[color-mix(in_oklab,var(--color-signal)_12%,transparent)] px-2.5 py-1 text-xs font-semibold text-[var(--color-signal-hi)]">
                      +{item.xp} XP
                    </span>
                  </div>
                ))
              ) : (
                <p className="py-6 text-center text-sm text-[var(--color-ink-mut)]">
                  No activity yet. Finish today&apos;s concept to start the streak.
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      </PageContainer>
    </AppShell>
  );
}