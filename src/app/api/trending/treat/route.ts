import { auth } from "@/auth"
import { prisma } from "@/server/db"
import { NextResponse } from "next/server"
import { z } from "zod"

const treatSchema = z.object({
  topicId: z.string(),
})

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await req.json()
  const parsed = treatSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid topic ID" }, { status: 400 })
  }

  const topic = await prisma.trendingTopic.findUnique({
    where: { id: parsed.data.topicId },
  })

  if (!topic) {
    return NextResponse.json({ error: "Topic not found" }, { status: 404 })
  }

  if (!topic.processed || !topic.aiLesson || !topic.aiQuiz) {
    return NextResponse.json({ error: "Topic not yet processed by AI" }, { status: 400 })
  }

  const lessonContent = topic.aiLesson as Record<string, unknown>
  const quizContent = topic.aiQuiz as Record<string, unknown>[]

  const pathSlug = topic.aiTags
    ? (JSON.parse(topic.aiTags as string) as string[])[0]?.toLowerCase().replace(/[^a-z0-9]/g, "-") || "trending"
    : "trending"

  let learningPath = await prisma.learningPath.findUnique({ where: { slug: pathSlug } })
  if (!learningPath) {
    learningPath = await prisma.learningPath.findUnique({ where: { slug: "frontend" } })
  }

  if (!learningPath) {
    return NextResponse.json({ error: "No learning path available" }, { status: 500 })
  }

  const maxOrder = await prisma.concept.findFirst({
    where: { pathId: learningPath.id },
    orderBy: { order: "desc" },
    select: { order: true },
  })

  const conceptSlug = topic.sourceTitle
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 80)

  const concept = await prisma.concept.create({
    data: {
      pathId: learningPath.id,
      title: topic.sourceTitle.slice(0, 100),
      slug: `${conceptSlug}-${topic.id.slice(0, 8)}`,
      order: (maxOrder?.order ?? 0) + 1,
      description: topic.aiSummary?.slice(0, 300) || `Trending topic from ${topic.source}`,
    },
  })

  const lesson = await prisma.lesson.create({
    data: {
      conceptId: concept.id,
      order: concept.order,
      content: lessonContent as object,
      quiz: quizContent as object,
    },
  })

  return NextResponse.json({ concept, lesson })
}
