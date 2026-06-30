import { auth } from "@/auth"
import { prisma } from "@/server/db"
import { startOfWeek, format, formatDistanceToNow } from "date-fns"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  const userId = session.user.id

  // Parallel queries for dashboard
  const [user, xpTransactions, userAchievements] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { totalXP: true, currentStreak: true, longestStreak: true, enrolledPathIds: true },
    }),
    prisma.xPTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.userAchievement.findMany({
      where: { userId },
      include: { achievement: true },
      orderBy: { unlockedAt: "desc" },
    }),
  ])

  if (!user) {
    return Response.json({ error: "User not found" }, { status: 404 })
  }

  // Weekly XP for chart
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
  const weeklyXpData = await prisma.xPTransaction.findMany({
    where: {
      userId,
      createdAt: { gte: weekStart },
    },
    select: { amount: true, createdAt: true },
  })

  // Aggregate XP by day of week
  const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
  const xpByDay = new Map<string, number>()
  weekDays.forEach((d) => xpByDay.set(d, 0))

  weeklyXpData.forEach((tx) => {
    const dayLabel = format(tx.createdAt, "EEE")
    xpByDay.set(dayLabel, (xpByDay.get(dayLabel) || 0) + tx.amount)
  })

  const weeklyXP = weekDays.map((day) => ({
    day,
    xp: xpByDay.get(day) || 0,
    active: format(new Date(), "EEE") === day,
  }))

  // Path progress
  const pathProgress = await prisma.learningPath.findMany({
    include: {
      concepts: {
        include: {
          lesson: {
            select: {
              progress: {
                where: { userId },
                select: { completed: true },
              },
            },
          },
        },
        orderBy: { order: "asc" },
      },
    },
  })

  const paths = pathProgress.map((p) => ({
    name: p.title,
    completed: p.concepts.filter((c) => c.lesson?.progress?.[0]?.completed).length,
    total: p.concepts.length,
    color: p.color,
  }))

  // Recent activity
  const recentActivity = xpTransactions.map((tx) => ({
    action:
      tx.reason === "lesson_complete"
        ? "Completed lesson"
        : tx.reason === "quiz_pass"
          ? "Passed quiz"
          : tx.reason === "achievement"
            ? "Earned achievement"
            : "Earned XP",
    xp: tx.amount,
    time: formatDistanceToNow(tx.createdAt, { addSuffix: true }),
  }))

  // Streak calendar dates
  const streakDays = await prisma.userDailyStreak.findMany({
    where: { userId, active: true },
    select: { date: true },
    orderBy: { date: "desc" },
    take: 60,
  })

  // Enrolled paths
  const enrolledPathIds: string[] = user.enrolledPathIds
    ? JSON.parse(user.enrolledPathIds)
    : []

  const allAchievements = await prisma.achievement.findMany({ orderBy: { order: "asc" } })

  const completedLessons = await prisma.userLessonProgress.count({
    where: { userId, completed: true },
  })

  const allAchievementsWithProgress = allAchievements.map((a) => {
    const earned = userAchievements.find((ua) => ua.achievementId === a.id)
    const criteria = a.criteria as { type: string; count: number }
    let progress: string | undefined

    if (!earned) {
      if (criteria.type === "lessonsCompleted") progress = `${completedLessons}/${criteria.count}`
      else if (criteria.type === "streak") progress = `${user.currentStreak}/${criteria.count}`
      else if (criteria.type === "totalXP") progress = `${user.totalXP}/${criteria.count}`
    }

    return {
      id: a.id,
      name: a.title,
      desc: a.description,
      icon: a.iconName,
      xpReward: a.xpReward,
      unlocked: !!earned,
      date: earned ? formatDistanceToNow(earned.unlockedAt, { addSuffix: true }) : undefined,
      progress,
    }
  })

  return Response.json({
    totalXP: user.totalXP,
    currentStreak: user.currentStreak,
    longestStreak: user.longestStreak,
    weeklyXP,
    paths,
    recentActivity,
    enrolledPathIds,
    achievements: allAchievementsWithProgress,
    streakDates: streakDays.map((s) => s.date),
    lessonsCompleted: completedLessons,
  })
}
