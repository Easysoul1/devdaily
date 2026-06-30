import { vi } from "vitest"

export const prisma = {
  user: {
    findUnique: vi.fn(),
    findMany: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  learningPath: {
    findUnique: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
  },
  concept: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
  },
  lesson: {
    findUnique: vi.fn(),
    findFirst: vi.fn(),
  },
  userLessonProgress: {
    findUnique: vi.fn(),
    findMany: vi.fn(),
    upsert: vi.fn(),
    count: vi.fn(),
  },
  xPTransaction: {
    create: vi.fn(),
    findMany: vi.fn(),
  },
  userDailyStreak: {
    findMany: vi.fn(),
    upsert: vi.fn(),
  },
  achievement: {
    findMany: vi.fn(),
  },
  userAchievement: {
    findMany: vi.fn(),
    create: vi.fn(),
  },
  $disconnect: vi.fn(),
}
