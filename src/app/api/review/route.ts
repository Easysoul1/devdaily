import { auth } from "@/auth"
import { prisma } from "@/server/db"
import { NextResponse } from "next/server"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const now = new Date()

  const schedules = await prisma.reviewSchedule.findMany({
    where: {
      userId: session.user.id,
      dueAt: { lte: now },
    },
    include: {
      lesson: {
        select: {
          id: true,
          order: true,
          quiz: true,
          concept: { select: { title: true, path: { select: { slug: true } } } },
        },
      },
    },
    orderBy: { dueAt: "asc" },
    take: 10,
  })

  return NextResponse.json({ reviews: schedules })
}
