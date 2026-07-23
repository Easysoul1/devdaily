"use server"

import { auth } from "@/auth"
import { prisma } from "@/server/db"
import { z } from "zod"
import { revalidatePath } from "next/cache"

/* ─── Schemas ────────────────────────────────────────────────── */

const completeLessonSchema = z.object({
  lessonId: z.string().min(1),
  quizAnswers: z.record(z.string(), z.number().min(0)).optional(),
})

const enrollPathSchema = z.object({
  pathId: z.string().min(1),
})

const unEnrollPathSchema = z.object({
  pathId: z.string().min(1),
})

const updateProfileSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  bio: z.string().max(500).optional(),
})

const notificationPrefsSchema = z.object({
  dailyReminder: z.boolean().optional(),
  emailDigest: z.boolean().optional(),
  quizReminders: z.boolean().optional(),
  streakAlerts: z.boolean().optional(),
})

/* ─── Helpers ────────────────────────────────────────────────── */

async function recalculateStreak(userId: string): Promise<number> {
  const streakDays = await prisma.userDailyStreak.findMany({
    where: { userId, active: true },
    orderBy: { date: "desc" },
    select: { date: true },
  })

  if (streakDays.length === 0) {
    await prisma.user.update({ where: { id: userId }, data: { currentStreak: 0 } })
    return 0
  }

  let streak = 1
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Check if most recent activity is today or yesterday
  const mostRecent = new Date(streakDays[0].date)
  const diffDays = Math.floor((today.getTime() - mostRecent.getTime()) / (1000 * 60 * 60 * 24))
  if (diffDays > 1) {
    // Streak broken — most recent activity is more than 1 day ago
    await prisma.user.update({ where: { id: userId }, data: { currentStreak: 0 } })
    return 0
  }

  // Count consecutive days from the most recent activity backward
  for (let i = 1; i < streakDays.length; i++) {
    const prevDate = new Date(streakDays[i - 1].date)
    const currDate = new Date(streakDays[i].date)
    prevDate.setHours(0, 0, 0, 0)
    currDate.setHours(0, 0, 0, 0)

    const gap = Math.floor((prevDate.getTime() - currDate.getTime()) / (1000 * 60 * 60 * 24))
    if (gap === 1) {
      streak++
    } else {
      break
    }
  }

  // Update user streak
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (user) {
    const newLongestStreak = Math.max(streak, user.longestStreak)
    await prisma.user.update({
      where: { id: userId },
      data: { currentStreak: streak, longestStreak: newLongestStreak },
    })
  }

  return streak
}

async function checkAchievements(userId: string): Promise<string[]> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      totalXP: true,
      currentStreak: true,
      enrolledPathIds: true,
      lessonProgress: { select: { completed: true, quizScore: true, quizTotal: true } },
    },
  })

  if (!user) return []

  const allAchievements = await prisma.achievement.findMany({ orderBy: { order: "asc" } })
  const earnedAchievementIds = new Set(
    (await prisma.userAchievement.findMany({ where: { userId }, select: { achievementId: true } })).map(
      (ua) => ua.achievementId
    )
  )

  const completedLessons = user.lessonProgress.filter((lp) => lp.completed).length
  const perfectQuizzes = user.lessonProgress.filter(
    (lp) => lp.quizScore !== null && lp.quizTotal !== null && lp.quizScore === lp.quizTotal
  ).length
  const enrolledPaths = user.enrolledPathIds ? (JSON.parse(user.enrolledPathIds) as string[]).length : 0

  const newlyUnlocked: string[] = []

  for (const achievement of allAchievements) {
    if (earnedAchievementIds.has(achievement.id)) continue

    const criteria = achievement.criteria as { type: string; count: number }
    let earned = false

    switch (criteria.type) {
      case "lessonsCompleted":
        earned = completedLessons >= criteria.count
        break
      case "streak":
        earned = user.currentStreak >= criteria.count
        break
      case "perfectQuizzes":
        earned = perfectQuizzes >= criteria.count
        break
      case "totalXP":
        earned = user.totalXP >= criteria.count
        break
      case "speedLesson":
        // Speed lesson check — simplified: award if they completed any lesson
        earned = completedLessons >= 1
        break
      case "pathsStarted":
        earned = enrolledPaths >= criteria.count
        break
    }

    if (earned) {
      await prisma.userAchievement.create({
        data: { userId, achievementId: achievement.id },
      })
      if (achievement.xpReward > 0) {
        await prisma.xPTransaction.create({
          data: {
            userId,
            amount: achievement.xpReward,
            reason: "achievement",
            reference: achievement.id,
          },
        })
        await prisma.user.update({
          where: { id: userId },
          data: { totalXP: { increment: achievement.xpReward } },
        })
      }
      newlyUnlocked.push(achievement.id)
    }
  }

  return newlyUnlocked
}

/* ─── Actions ────────────────────────────────────────────────── */

export async function completeLesson(formData: FormData) {
  const session = await auth()
  if (!session?.user?.id) {
    return { error: "Unauthorized" }
  }

  const raw = {
    lessonId: formData.get("lessonId") as string,
    quizAnswers: formData.get("quizAnswers")
      ? JSON.parse(formData.get("quizAnswers") as string)
      : undefined,
  }

  const parsed = completeLessonSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: "Invalid input", details: parsed.error.flatten() }
  }

  const { lessonId, quizAnswers } = parsed.data

  // Check if already completed (idempotent)
  const existing = await prisma.userLessonProgress.findUnique({
    where: { userId_lessonId: { userId: session.user.id, lessonId } },
  })
  if (existing?.completed) {
    return { error: "Lesson already completed" }
  }

  // Fetch lesson with quiz data
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    select: { quiz: true, concept: { select: { title: true } } },
  })
  if (!lesson) {
    return { error: "Lesson not found" }
  }

  // Calculate quiz score
  const quizData = lesson.quiz as { correct: number }[]
  let quizScore = 0
  const quizTotal = quizData.length

  if (quizAnswers) {
    for (let i = 0; i < quizData.length; i++) {
      const userAnswer = quizAnswers[i.toString()]
      if (userAnswer !== undefined && userAnswer === quizData[i].correct) {
        quizScore++
      }
    }
  }

  const baseXp = 10
  const quizXp = quizScore * 4
  const totalXp = baseXp + quizXp

  // Create progress record
  await prisma.userLessonProgress.upsert({
    where: { userId_lessonId: { userId: session.user.id, lessonId } },
    create: {
      userId: session.user.id,
      lessonId,
      completed: true,
      quizScore,
      quizTotal,
      xpEarned: totalXp,
      completedAt: new Date(),
    },
    update: {
      completed: true,
      quizScore,
      quizTotal,
      xpEarned: totalXp,
      completedAt: new Date(),
    },
  })

  // Create XP transaction
  await prisma.xPTransaction.create({
    data: {
      userId: session.user.id,
      amount: totalXp,
      reason: quizScore === quizTotal && quizTotal > 0 ? "quiz_pass" : "lesson_complete",
      reference: lessonId,
    },
  })

  // Update total XP
  await prisma.user.update({
    where: { id: session.user.id },
    data: { totalXP: { increment: totalXp } },
  })

  // Create daily streak entry
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  await prisma.userDailyStreak.upsert({
    where: { userId_date: { userId: session.user.id, date: today } },
    create: { userId: session.user.id, date: today, active: true },
    update: { active: true },
  })

  // Create review schedule (spaced repetition — SM-2 initial)
  await prisma.reviewSchedule.upsert({
    where: { userId_lessonId: { userId: session.user.id, lessonId } },
    create: {
      userId: session.user.id,
      lessonId,
      dueAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      interval: 1,
      ease: 2.5,
    },
    update: {
      dueAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      interval: 1,
      ease: 2.5,
    },
  })

  // Recalculate streak
  const streak = await recalculateStreak(session.user.id)

  // Check achievements
  await checkAchievements(session.user.id)

  revalidatePath("/dashboard")
  revalidatePath("/progress")
  revalidatePath("/lesson")

  return {
    success: true,
    xpEarned: totalXp,
    quizScore,
    quizTotal,
    currentStreak: streak,
  }
}

export async function enrollPath(formData: FormData) {
  const session = await auth()
  if (!session?.user?.id) {
    return { error: "Unauthorized" }
  }

  const parsed = enrollPathSchema.safeParse({
    pathId: formData.get("pathId") as string,
  })
  if (!parsed.success) {
    return { error: "Invalid path ID" }
  }

  const { pathId } = parsed.data

  // Verify path exists
  const path = await prisma.learningPath.findUnique({ where: { id: pathId } })
  if (!path) {
    return { error: "Path not found" }
  }

  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  const enrolled: string[] = user?.enrolledPathIds ? JSON.parse(user.enrolledPathIds) : []

  if (!enrolled.includes(pathId)) {
    enrolled.push(pathId)
    await prisma.user.update({
      where: { id: session.user.id },
      data: { enrolledPathIds: JSON.stringify(enrolled) },
    })
  }

  await checkAchievements(session.user.id)

  revalidatePath("/settings")
  revalidatePath("/dashboard")

  return { success: true, enrolledPaths: enrolled }
}

export async function unEnrollPath(formData: FormData) {
  const session = await auth()
  if (!session?.user?.id) {
    return { error: "Unauthorized" }
  }

  const parsed = unEnrollPathSchema.safeParse({
    pathId: formData.get("pathId") as string,
  })
  if (!parsed.success) {
    return { error: "Invalid path ID" }
  }

  const { pathId } = parsed.data

  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  const enrolled: string[] = user?.enrolledPathIds ? JSON.parse(user.enrolledPathIds) : []

  if (enrolled.length <= 1) {
    return { error: "Must keep at least one path enrolled" }
  }

  const updated = enrolled.filter((id: string) => id !== pathId)
  await prisma.user.update({
    where: { id: session.user.id },
    data: { enrolledPathIds: JSON.stringify(updated) },
  })

  revalidatePath("/settings")

  return { success: true, enrolledPaths: updated }
}

export async function updateProfile(formData: FormData) {
  const session = await auth()
  if (!session?.user?.id) {
    return { error: "Unauthorized" }
  }

  const raw = {
    name: formData.get("name") as string | undefined,
    bio: formData.get("bio") as string | undefined,
  }

  const parsed = updateProfileSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: "Invalid input", details: parsed.error.flatten() }
  }

  const user = await prisma.user.update({
    where: { id: session.user.id },
    data: parsed.data,
    select: { id: true, name: true, email: true, bio: true, image: true },
  })

  revalidatePath("/settings")
  revalidatePath("/dashboard")

  return { success: true, user }
}

export async function updateNotificationPrefs(formData: FormData) {
  const session = await auth()
  if (!session?.user?.id) {
    return { error: "Unauthorized" }
  }

  const raw: Record<string, boolean | undefined> = {}
  for (const key of ["dailyReminder", "emailDigest", "quizReminders", "streakAlerts"]) {
    const val = formData.get(key)
    if (val !== null) raw[key] = val === "true"
  }

  const parsed = notificationPrefsSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: "Invalid input", details: parsed.error.flatten() }
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: parsed.data,
  })

  revalidatePath("/settings")

  return { success: true }
}
