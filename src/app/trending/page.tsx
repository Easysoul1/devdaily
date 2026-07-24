"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  RefreshCw,
  ExternalLink,
  Sparkles,
  Code2,
  BookOpen,
  MessageCircle,
  Newspaper,
  FileText,
  GitBranch,
  Zap,
  AlertCircle,
} from "lucide-react";
import { AppShell } from "@/components/ui/AppShell";
import { PageContainer, EmptyState, Skeleton, DifficultyTag } from "@/components/ui/primitives";

const sourceMeta: Record<string, { label: string; color: string; icon: typeof Code2 }> = {
  stackoverflow: { label: "Stack Overflow", color: "#f0a868", icon: Code2 },
  devto: { label: "Dev.to", color: "#6ea8fe", icon: BookOpen },
  reddit: { label: "Reddit", color: "#f0a868", icon: MessageCircle },
  hackernews: { label: "Hacker News", color: "#f0a868", icon: Newspaper },
  medium: { label: "Medium", color: "#b6b8bd", icon: FileText },
  github: { label: "GitHub trending", color: "#b79cf0", icon: GitBranch },
};

type Topic = {
  id: string;
  sourceUrl: string;
  sourceTitle: string;
  source: string;
  sourceScore: number | null;
  aiSummary: string | null;
  aiDifficulty: string | null;
  aiTags: string | null;
  processed: boolean;
  createdAt: string;
};

export default function TrendingPage() {
  const router = useRouter();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [treating, setTreating] = useState<string | null>(null);
  const [error, setError] = useState("");

  const fetchTopics = useCallback(async () => {
    try {
      const res = await fetch("/api/trending");
      if (!res.ok) throw new Error("Failed to load");
      const data = await res.json();
      setTopics(data.topics);
    } catch {
      setError("Couldn't load trending topics. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/trending");
        if (!res.ok) throw new Error("Failed to load");
        const data = await res.json();
        if (active) setTopics(data.topics);
      } catch {
        if (active) setError("Couldn't load trending topics. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    setError("");
    try {
      const res = await fetch("/api/trending/refresh", { method: "POST" });
      if (!res.ok) throw new Error("Refresh failed");
      await fetchTopics();
    } catch {
      setError("Refresh failed. Please try again.");
    } finally {
      setRefreshing(false);
    }
  };

  const handleTreat = async (topicId: string) => {
    setTreating(topicId);
    setError("");
    try {
      const res = await fetch("/api/trending/treat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topicId }),
      });
      if (!res.ok) throw new Error("Treat failed");
      router.push("/dashboard");
    } catch {
      setError("Couldn't convert this to a lesson. Please try again.");
    } finally {
      setTreating(null);
    }
  };

  const tags = (raw: string | null) => {
    if (!raw) return [];
    try {
      return JSON.parse(raw) as string[];
    } catch {
      return [];
    }
  };

  const refreshAction = (
    <button
      onClick={handleRefresh}
      disabled={refreshing}
      className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-line-strong)] bg-[var(--color-surface-2)] px-3.5 py-2 text-sm font-medium text-[var(--color-ink-soft)] transition-colors hover:border-[var(--color-signal)] hover:text-[var(--color-ink)] disabled:opacity-50"
    >
      <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} strokeWidth={1.75} />
      {refreshing ? "Refreshing" : "Refresh"}
    </button>
  );

  return (
    <AppShell title="Trending" action={refreshAction}>
      <PageContainer>
        <div className="mb-8">
          <h1 className="flex items-center gap-2.5 font-display text-2xl font-semibold tracking-tight text-[var(--color-ink)]">
            <Zap className="h-6 w-6 text-[var(--color-signal)]" strokeWidth={1.75} />
            Trending in tech
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-mut)]">
            Distilled from Stack Overflow, Hacker News, Reddit and Dev.to — then turned into something teachable.
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-xl border border-[color-mix(in_oklab,var(--color-bad)_35%,transparent)] bg-[color-mix(in_oklab,var(--color-bad)_10%,transparent)] p-4 text-sm text-[var(--color-bad)]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32 w-full rounded-[var(--radius-xl)]" />
            ))}
          </div>
        ) : topics.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="No topics yet"
            description="Pull the latest from across the web and we'll summarize each one into a teachable concept."
            action={refreshAction}
          />
        ) : (
          <div className="grid gap-4">
            {topics.map((topic) => {
              const meta = sourceMeta[topic.source] || sourceMeta.stackoverflow;
              const Icon = meta.icon;
              return (
                <div
                  key={topic.id}
                  className="group rounded-[var(--radius-xl)] border border-[var(--color-line)] bg-[var(--color-surface)] p-5 transition-colors hover:border-[var(--color-line-strong)]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex items-center gap-2">
                        <span
                          className="flex h-6 w-6 items-center justify-center rounded-lg"
                          style={{ backgroundColor: `color-mix(in oklab, ${meta.color} 16%, transparent)` }}
                        >
                          <Icon className="h-3.5 w-3.5" style={{ color: meta.color }} />
                        </span>
                        <span className="text-xs font-medium text-[var(--color-ink-mut)]">{meta.label}</span>
                        {topic.sourceScore != null && topic.sourceScore > 0 && (
                          <span className="tnum text-xs text-[var(--color-ink-faint)]">
                            · {topic.sourceScore} pts
                          </span>
                        )}
                      </div>

                      <a
                        href={topic.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-base font-semibold leading-snug text-[var(--color-ink)] transition-colors hover:text-[var(--color-signal)]"
                      >
                        {topic.sourceTitle}
                        <ExternalLink className="ml-1.5 inline h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
                      </a>

                      {topic.processed && topic.aiSummary && (
                        <p className="mt-2 line-clamp-2 text-sm text-[var(--color-ink-mut)]">
                          {topic.aiSummary}
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {topic.aiDifficulty && <DifficultyTag level={topic.aiDifficulty} />}
                        {tags(topic.aiTags)
                          .slice(0, 3)
                          .map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md bg-[var(--color-surface-2)] px-2 py-0.5 font-mono text-[11px] text-[var(--color-ink-mut)]"
                            >
                              #{tag}
                            </span>
                          ))}
                        <span className="tnum text-[11px] text-[var(--color-ink-faint)]">
                          {new Date(topic.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                    </div>

                    {topic.processed && (
                      <button
                        onClick={() => handleTreat(topic.id)}
                        disabled={treating === topic.id}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[var(--color-signal)] px-3.5 py-2 text-xs font-semibold text-[var(--color-signal-ink)] transition-transform hover:-translate-y-0.5 disabled:opacity-50"
                      >
                        {treating === topic.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Zap className="h-3.5 w-3.5" strokeWidth={2} />
                        )}
                        {treating === topic.id ? "Building" : "Make lesson"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </PageContainer>
    </AppShell>
  );
}