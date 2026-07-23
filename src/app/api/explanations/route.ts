import { auth } from "@/auth"
import { prisma } from "@/server/db"
import { NextResponse } from "next/server"
import { z } from "zod"

const createSchema = z.object({
  lessonId: z.string(),
  content: z.string().min(30, "Explanation must be at least 30 characters"),
})

export async function GET(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const url = new URL(req.url)
  const lessonId = url.searchParams.get("lessonId")

  if (!lessonId) {
    return NextResponse.json({ error: "lessonId required" }, { status: 400 })
  }

  const explanations = await prisma.conceptExplanation.findMany({
    where: { lessonId },
    include: { user: { select: { name: true, image: true } } },
    orderBy: { votes: "desc" },
    take: 20,
  })

  return NextResponse.json({ explanations })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await req.json()
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const explanation = await prisma.conceptExplanation.create({
    data: {
      lessonId: parsed.data.lessonId,
      userId: session.user.id,
      content: parsed.data.content,
    },
    include: { user: { select: { name: true, image: true } } },
  })

  return NextResponse.json({ explanation }, { status: 201 })
}
