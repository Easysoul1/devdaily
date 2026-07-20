import { describe, it, expect, vi, beforeEach } from "vitest"

const mockPrisma = vi.hoisted(() => ({
  user: { findUnique: vi.fn(), findMany: vi.fn(), update: vi.fn(), delete: vi.fn() },
  learningPath: { findUnique: vi.fn(), findMany: vi.fn() },
  xPTransaction: { create: vi.fn(), findMany: vi.fn() },
  userLessonProgress: { findUnique: vi.fn(), findMany: vi.fn(), upsert: vi.fn() },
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
vi.mock("bcryptjs", async () => {
  const actual = await vi.importActual<typeof import("bcryptjs")>("bcryptjs")
  return {
    ...actual,
    default: {
      hash: vi.fn().mockResolvedValue("hashed-password"),
      compare: vi.fn().mockResolvedValue(true),
    },
    hash: vi.fn().mockResolvedValue("hashed-password"),
    compare: vi.fn().mockResolvedValue(true),
  }
})

import { auth } from "@/auth"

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

describe("changePassword", () => {
  it("changes password with valid current password", async () => {
    const { prisma } = await import("@/server/db")
    vi.mocked(prisma.user.findUnique).mockResolvedValue({
      id: "user-1",
      email: "test@test.com",
      name: "Test",
      bio: null,
      image: null,
      passwordHash: "old-hashed-password",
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

    const { changePassword } = await import("@/server/actions/settings")
    const form = new FormData()
    form.set("currentPassword", "correct-password")
    form.set("newPassword", "new-password-123")

    const result = await changePassword(form)
    expect(result.success).toBe(true)
  })

  it("returns error for users without password login", async () => {
    const { prisma } = await import("@/server/db")
    vi.mocked(prisma.user.findUnique).mockResolvedValue({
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

    const { changePassword } = await import("@/server/actions/settings")
    const form = new FormData()
    form.set("currentPassword", "any")
    form.set("newPassword", "new-password-123")

    const result = await changePassword(form)
    expect(result.error).toBe("Password login not enabled for this account")
  })
})

describe("deleteAccount", () => {
  it("deletes user account", async () => {
    const { prisma } = await import("@/server/db")
    vi.mocked(prisma.user.delete).mockResolvedValue({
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

    const { deleteAccount } = await import("@/server/actions/settings")
    const result = await deleteAccount()
    expect(result.success).toBe(true)
  })
})
