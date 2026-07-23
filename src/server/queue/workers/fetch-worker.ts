import { Worker } from "bullmq"
import { getRedis } from "../connection"
import { prisma } from "@/server/db"
import { enqueueProcess } from "../index"
import { fetchStackOverflow } from "@/server/fetchers/stackoverflow"
import { fetchDevto } from "@/server/fetchers/devto"
import { fetchReddit } from "@/server/fetchers/reddit"
import { fetchHackerNews } from "@/server/fetchers/hackernews"
import { fetchMedium } from "@/server/fetchers/medium"
import { fetchGitHubTrending } from "@/server/fetchers/github-trending"

const fetchers: Record<string, () => Promise<{ title: string; url: string; description: string; score: number }[]>> = {
  stackoverflow: fetchStackOverflow,
  devto: fetchDevto,
  reddit: fetchReddit,
  hackernews: fetchHackerNews,
  medium: fetchMedium,
  github: fetchGitHubTrending,
}

async function processJob(source: string) {
  const fetch = fetchers[source]
  if (!fetch) return

  const items = await fetch()
  for (const item of items) {
    const existing = await prisma.trendingTopic.findUnique({ where: { sourceUrl: item.url } })
    if (existing) continue

    const topic = await prisma.trendingTopic.create({
      data: {
        sourceUrl: item.url,
        sourceTitle: item.title.slice(0, 500),
        source,
        sourceScore: item.score,
        description: item.description?.slice(0, 2000) || null,
      },
    })

    await enqueueProcess(topic.id)
  }
}

export function startFetchWorker() {
  try {
    const worker = new Worker(
      "content-fetch",
      async (job) => {
        await processJob(job.data.source)
      },
      { connection: getRedis(), concurrency: 1 }
    )

    worker.on("failed", (job, err) => {
      console.error(`[fetch-worker] ${job?.data.source} failed:`, err.message)
    })

    return worker
  } catch {
    console.warn("[fetch-worker] Redis unavailable — skipping worker start")
    return null
  }
}
