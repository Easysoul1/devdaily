import { Queue } from "bullmq"
import { getRedis } from "./connection"

let fetchQueueInstance: Queue | null = null
let processQueueInstance: Queue | null = null

function getFetchQueue(): Queue | null {
  if (!fetchQueueInstance) {
    try {
      fetchQueueInstance = new Queue("content-fetch", {
        connection: getRedis(),
        defaultJobOptions: {
          attempts: 3,
          backoff: { type: "exponential", delay: 10000 },
          removeOnComplete: { age: 3600 },
          removeOnFail: { age: 86400 },
        },
      })
    } catch {
      return null
    }
  }
  return fetchQueueInstance
}

function getProcessQueue(): Queue | null {
  if (!processQueueInstance) {
    try {
      processQueueInstance = new Queue("content-process", {
        connection: getRedis(),
        defaultJobOptions: {
          attempts: 2,
          backoff: { type: "exponential", delay: 30000 },
          removeOnComplete: { age: 3600 },
          removeOnFail: { age: 86400 },
        },
      })
    } catch {
      return null
    }
  }
  return processQueueInstance
}

export async function enqueueFetch(source: string) {
  const q = getFetchQueue()
  if (!q) return
  try {
    await q.add("fetch-source", { source }, { jobId: `fetch-${source}-${Date.now()}` })
  } catch {}
}

export async function enqueueProcess(topicId: string) {
  const q = getProcessQueue()
  if (!q) return
  try {
    await q.add("process-topic", { topicId }, { jobId: `process-${topicId}` })
  } catch {}
}
