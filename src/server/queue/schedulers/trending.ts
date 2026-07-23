import { getRedis } from "../connection"
import { enqueueFetch } from "../index"

const SOURCES = ["stackoverflow", "devto", "reddit", "hackernews", "medium", "github"]

export async function runTrendingRefresh() {
  for (const source of SOURCES) {
    await enqueueFetch(source)
  }
}
