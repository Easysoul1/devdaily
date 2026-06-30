import { auth } from "@/auth"
import { prisma } from "@/server/db"
import { NextRequest } from "next/server"

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  const lessonId = req.nextUrl.searchParams.get("id")

  if (lessonId) {
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        concept: {
          include: { path: true },
        },
      },
    })
    if (!lesson) {
      return Response.json({ error: "Lesson not found" }, { status: 404 })
    }

    const progress = await prisma.userLessonProgress.findUnique({
      where: { userId_lessonId: { userId: session.user.id, lessonId: lesson.id } },
    })

    return Response.json({
      ...lesson,
      progress,
    })
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { enrolledPathIds: true },
  })

  const enrolledPathIds: string[] = user?.enrolledPathIds
    ? JSON.parse(user.enrolledPathIds)
    : []

  if (enrolledPathIds.length === 0) {
    return Response.json({ error: "No enrolled paths" }, { status: 404 })
  }

  const nextLesson = await prisma.lesson.findFirst({
    where: {
      concept: {
        pathId: { in: enrolledPathIds },
        lesson: {
          progress: {
            none: {
              userId: session.user.id,
              completed: true,
            },
          },
        },
      },
    },
    include: {
      concept: {
        include: { path: true },
      },
    },
    orderBy: [{ concept: { pathId: "asc" } }, { concept: { order: "asc" } }],
  })

  if (!nextLesson) {
    return Response.json({ error: "All lessons completed" }, { status: 404 })
  }

  const progress = await prisma.userLessonProgress.findUnique({
    where: { userId_lessonId: { userId: session.user.id, lessonId: nextLesson.id } },
  })

  return Response.json({
    ...nextLesson,
    progress,
  })
}
