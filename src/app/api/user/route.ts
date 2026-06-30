import { auth } from "@/auth"
import { prisma } from "@/server/db"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      bio: true,
      image: true,
      totalXP: true,
      currentStreak: true,
      enrolledPathIds: true,
      dailyReminder: true,
      emailDigest: true,
      quizReminders: true,
      streakAlerts: true,
      passwordHash: true,
      createdAt: true,
    },
  })

  if (!user) {
    return Response.json({ error: "User not found" }, { status: 404 })
  }

  const enrolledPathIds: string[] = user.enrolledPathIds
    ? JSON.parse(user.enrolledPathIds)
    : []

  const paths = await prisma.learningPath.findMany({
    orderBy: { order: "asc" },
    select: { id: true, slug: true, title: true, color: true },
  })

  return Response.json({
    ...user,
    enrolledPathIds,
    paths,
    hasPassword: !!user.passwordHash,
  })
}
