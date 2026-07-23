"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import {
  Loader2, RefreshCw, ExternalLink, Sparkles,
  Code2, BookOpen, MessageCircle, Newspaper, FileText, GitBranch,
  Zap, AlertCircle,
} from "lucide-react"

const sourceMeta: Record<string, { label: string; color: string; icon: typeof Code2 }> = {
  stackoverflow: { label: "Stack Overflow", color: "#F58025", icon: Code2 },
  devto: { label: "Dev.to", color: "#0A0A0A", icon: BookOpen },
  reddit: { label: "Reddit", color: "#FF4500", icon: MessageCircle },
  hackernews: { label: "Hacker News", color: "#FF6600", icon: Newspaper },
  medium: { label: "Medium", color: "#000000", icon: FileText },
  github: { label: "GitHub Trending", color: "#6e40c9", icon: GitBranch },
}

type Topic = {
  id: string
  sourceUrl: string
  sourceTitle: string
  source: string
  sourceScore: number | null
  aiSummary: string | null
  aiDifficulty: string | null
  aiTags: string | null
  processed: boolean
  createdAt: string
}

export default function TrendingPage() {
  const router = useRouter()
  const [topics, setTopics] = useState<Topic[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [treating, setTreating] = useState<string | null>(null)
  const [error, setError] = useState("")

  const fetchTopics = useCallback(async () => {
    try {
      const res = await fetch("/api/trending")
      if (!res.ok) throw new Error("Failed to load")
      const data = await res.json()
      setTopics(data.topics)
    } catch {
      setError("Could not load trending topics.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchTopics() }, [fetchTopics])

  const handleRefresh = async () => {
    setRefreshing(true)
    setError("")
    try {
      const res = await fetch("/api/trending/refresh", { method: "POST" })
      if (!res.ok) throw new Error("Refresh failed")
      await fetchTopics()
    } catch {
      setError("Refresh failed. Try again.")
    } finally {
      setRefreshing(false)
    }
  }

  const handleTreat = async (topicId: string) => {
    setTreating(topicId)
    setError("")
    try {
      const res = await fetch("/api/trending/treat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topicId }),
      })
      if (!res.ok) throw new Error("Treat failed")
      router.push("/dashboard")
    } catch {
      setError("Could not convert to lesson. Try again.")
    } finally {
      setTreating(null)
    }
  }

  const difficultyColor = (d: string | null) => {
    switch (d) {
      case "beginner": return "text-emerald-400 bg-emerald-400/10"
      case "intermediate": return "text-amber-400 bg-amber-400/10"
      case "advanced": return "text-rose-400 bg-rose-400/10"
      default: return "text-neutral-400 bg-neutral-400/10"
    }
  }

  const tags = (raw: string | null) => {
    if (!raw) return []
    try { return JSON.parse(raw) as string[] } catch { return [] }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#2563EB] animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <div className="max-w-5xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-3xl font-bold text-[#FAFAFA] flex items-center gap-3">
              <Zap className="w-7 h-7 text-[#2563EB]" />
              Trending in Tech
            </h1>
            <p className="text-[#A3A3A3] mt-1 text-sm">
              Curated from Stack Overflow, Medium, Reddit, and more
            </p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-[#D4D4D4] hover:bg-white/10 hover:text-[#FAFAFA] transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-[#DC2626]/10 border border-[#DC2626]/20 text-sm text-[#FCA5A5] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {topics.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-7 h-7 text-[#525252]" />
            </div>
            <p className="text-[#A3A3A3] text-lg">No trending topics yet</p>
            <p className="text-[#525252] text-sm mt-1">Click Refresh to fetch the latest from across the web</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {topics.map((topic) => {
              const meta = sourceMeta[topic.source] || sourceMeta.stackoverflow
              const Icon = meta.icon
              return (
                <div
                  key={topic.id}
                  className="group rounded-2xl bg-white/[0.03] border border-white/10 hover:border-white/20 transition-all p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      {/* Source badge */}
                      <div className="flex items-center gap-2 mb-2">
                        <div
                          className="w-6 h-6 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: `${meta.color}20` }}
                        >
                          <Icon className="w-3.5 h-3.5" style={{ color: meta.color }} />
                        </div>
                        <span className="text-xs font-medium text-[#737373]">{meta.label}</span>
                        {topic.sourceScore != null && topic.sourceScore > 0 && (
                          <span className="text-xs text-[#525252]">· {topic.sourceScore} pts</span>
                        )}
                      </div>

                      {/* Title */}
                      <a
                        href={topic.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#FAFAFA] font-semibold text-base leading-snug hover:text-[#2563EB] transition-colors"
                      >
                        {topic.sourceTitle}
                        <ExternalLink className="w-3 h-3 inline ml-1.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </a>

                      {/* Summary */}
                      {topic.processed && topic.aiSummary && (
                        <p className="text-[#A3A3A3] text-sm mt-2 line-clamp-2">{topic.aiSummary}</p>
                      )}

                      {/* Tags + Difficulty + Treat */}
                      <div className="flex items-center gap-2 mt-3 flex-wrap">
                        {topic.aiDifficulty && (
                          <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md ${difficultyColor(topic.aiDifficulty)}`}>
                            {topic.aiDifficulty}
                          </span>
                        )}
                        {tags(topic.aiTags).slice(0, 3).map((tag) => (
                          <span key={tag} className="text-[10px] font-medium text-[#525252] bg-white/5 px-2 py-0.5 rounded-md">
                            #{tag}
                          </span>
                        ))}
                        <span className="text-[10px] text-[#525252]">
                          {new Date(topic.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                        </span>
                      </div>
                    </div>

                    {/* Treat button */}
                    {topic.processed && (
                      <button
                        onClick={() => handleTreat(topic.id)}
                        disabled={treating === topic.id}
                        className="shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8] transition-all disabled:opacity-50"
                      >
                        {treating === topic.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Zap className="w-3.5 h-3.5" />
                        )}
                        {treating === topic.id ? "Treating..." : "Treat"}
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
