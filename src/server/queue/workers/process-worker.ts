import { Worker } from "bullmq"
import { getRedis } from "../connection"
import { prisma } from "@/server/db"
import { processTrendingTopic } from "@/server/ai/trending-pipeline"

async function processJob(topicId: string) {
  const topic = await prisma.trendingTopic.findUnique({ where: { id: topicId } })
  if (!topic || topic.processed) return

  const result = await processTrendingTopic(topic)
  if (!result) return

  await prisma.trendingTopic.update({
    where: { id: topicId },
    data: {
      aiSummary: result.summary,
      aiDifficulty: result.difficulty,
      aiTags: JSON.stringify(result.tags),
      aiLesson: result.lesson as object,
      aiQuiz: result.quiz as object,
      processed: true,
      processedAt: new Date(),
    },
  })
}

export function startProcessWorker() {
  try {
    const worker = new Worker(
      "content-process",
      async (job) => {
        await processJob(job.data.topicId)
      },
      { connection: getRedis(), concurrency: 2 }
    )

    worker.on("failed", (job, err) => {
      console.error(`[process-worker] ${job?.data.topicId} failed:`, err.message)
    })

    return worker
  } catch {
    console.warn("[process-worker] Redis unavailable — skipping worker start")
    return null
  }
}
