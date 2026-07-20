import { describe, it, expect, vi, beforeEach } from "vitest"

const mockPrisma = vi.hoisted(() => ({
  user: { findUnique: vi.fn(), findMany: vi.fn(), update: vi.fn(), delete: vi.fn() },
  learningPath: { findUnique: vi.fn(), findMany: vi.fn(), create: vi.fn() },
  concept: { findMany: vi.fn() },
  lesson: { findUnique: vi.fn(), findFirst: vi.fn() },
  userLessonProgress: { findUnique: vi.fn(), findMany: vi.fn(), upsert: vi.fn(), count: vi.fn() },
  xPTransaction: { create: vi.fn(), findMany: vi.fn() },
  userDailyStreak: { findMany: vi.fn(), upsert: vi.fn() },
  achievement: { findMany: vi.fn() },
  userAchievement: { findMany: vi.fn(), create: vi.fn() },
  $disconnect: vi.fn(),
}))

vi.mock("server-only", () => ({}))
vi.mock("@/server/db", () => ({ prisma: mockPrisma }))
vi.mock("@/auth", () => ({
  auth: vi.fn(),
  signIn: vi.fn(),
  signOut: vi.fn(),
  handlers: {},
}))
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }))

import { auth } from "@/auth"
import { prisma } from "@/server/db"

// `auth` has overloaded signatures (session getter + middleware wrapper), so
// vi.mocked() picks the wrong overload. Cast to the session-getter shape used here.
const mockAuth = auth as unknown as ReturnType<typeof vi.fn>

const mockSession = {
  user: { id: "user-1", email: "test@test.com", name: "Test" },
  expires: "2099-01-01T00:00:00.000Z",
}

beforeEach(() => {
  vi.clearAllMocks()
  mockAuth.mockResolvedValue(mockSession)
})

describe("completeLesson", () => {
  it("returns error for unauthorized users", async () => {
    mockAuth.mockResolvedValue(null)

    const { completeLesson } = await import("@/server/actions/progress")
    const form = new FormData()
    form.set("lessonId", "lesson-1")

    const result = await completeLesson(form)
    expect(result).toEqual({ error: "Unauthorized" })
  })

  it("returns error for missing lesson ID", async () => {
    const { completeLesson } = await import("@/server/actions/progress")
    const form = new FormData()

    const result = await completeLesson(form)
    expect(result.error).toBe("Invalid input")
  })

  it("returns error if lesson already completed", async () => {
    vi.mocked(prisma.userLessonProgress.findUnique).mockResolvedValue({
      id: "progress-1",
      userId: "user-1",
      lessonId: "lesson-1",
      completed: true,
      quizScore: 5,
      quizTotal: 5,
      xpEarned: 30,
      completedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const { completeLesson } = await import("@/server/actions/progress")
    const form = new FormData()
    form.set("lessonId", "lesson-1")

    const result = await completeLesson(form)
    expect(result).toEqual({ error: "Lesson already completed" })
  })
})

describe("enrollPath", () => {
  it("enrolls user in a path", async () => {
    vi.mocked(prisma.learningPath.findUnique).mockResolvedValue({
      id: "path-1",
      slug: "frontend",
      title: "Frontend",
      description: "Test",
      color: "#000",
      order: 1,
      createdAt: new Date(),
    })
    vi.mocked(prisma.user.findUnique)
      .mockResolvedValueOnce({
        id: "user-1",
        email: "test@test.com",
        name: "Test",
        bio: null,
        image: null,
        passwordHash: null,
        totalXP: 0,
        currentStreak: 0,
        longestStreak: 0,
        enrolledPathIds: null,
        dailyReminder: true,
        emailDigest: false,
        quizReminders: true,
        streakAlerts: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      // Second call is checkAchievements' query, which includes the
      // lessonProgress relation — not part of the base User return type.
      .mockResolvedValueOnce({
        id: "user-1",
        totalXP: 0,
        currentStreak: 0,
        enrolledPathIds: null,
        lessonProgress: [],
      } as never)
    vi.mocked(prisma.userAchievement.findMany).mockResolvedValue([])
    vi.mocked(prisma.achievement.findMany).mockResolvedValue([])

    const { enrollPath } = await import("@/server/actions/progress")
    const form = new FormData()
    form.set("pathId", "path-1")

    const result = await enrollPath(form)
    expect(result.success).toBe(true)
  })
})
