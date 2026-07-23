import { auth } from "@/auth"
import { NextResponse } from "next/server"
import { fetchAllSources } from "@/server/fetchers/registry"
import { prisma } from "@/server/db"
import { enqueueProcess } from "@/server/queue"

export async function POST() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const items = await fetchAllSources()
  let created = 0

  for (const item of items) {
    const existing = await prisma.trendingTopic.findUnique({ where: { sourceUrl: item.url } })
    if (existing) continue

    const topic = await prisma.trendingTopic.create({
      data: {
        sourceUrl: item.url,
        sourceTitle: item.title.slice(0, 500),
        source: item.source,
        sourceScore: item.score,
        description: item.description?.slice(0, 2000) || null,
      },
    })

    try {
      await enqueueProcess(topic.id)
    } catch {}
    created++
  }

  return NextResponse.json({ created, total: items.length })
}
