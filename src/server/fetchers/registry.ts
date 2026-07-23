import { fetchStackOverflow } from "./stackoverflow"
import { fetchDevto } from "./devto"
import { fetchReddit } from "./reddit"
import { fetchHackerNews } from "./hackernews"
import { fetchMedium } from "./medium"
import { fetchGitHubTrending } from "./github-trending"

export const sourceLabels: Record<string, string> = {
  stackoverflow: "Stack Overflow",
  devto: "Dev.to",
  reddit: "Reddit",
  hackernews: "Hacker News",
  medium: "Medium",
  github: "GitHub Trending",
}

export const sourceIcons: Record<string, string> = {
  stackoverflow: "Code2",
  devto: "BookOpen",
  reddit: "MessageCircle",
  hackernews: "Newspaper",
  medium: "FileText",
  github: "GitBranch",
}

export const sourceColors: Record<string, string> = {
  stackoverflow: "#F58025",
  devto: "#0A0A0A",
  reddit: "#FF4500",
  hackernews: "#FF6600",
  medium: "#000000",
  github: "#6e40c9",
}

export async function fetchAllSources() {
  const results = await Promise.allSettled([
    fetchStackOverflow(),
    fetchDevto(),
    fetchReddit(),
    fetchHackerNews(),
    fetchMedium(),
    fetchGitHubTrending(),
  ])

  const all: { title: string; url: string; description: string; score: number; source: string }[] = []

  const sources = ["stackoverflow", "devto", "reddit", "hackernews", "medium", "github"]
  results.forEach((result, i) => {
    if (result.status === "fulfilled") {
      result.value.forEach((item) => {
        all.push({ ...item, source: sources[i] })
      })
    }
  })

  return all.sort((a, b) => b.score - a.score).slice(0, 30)
}
