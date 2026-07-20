/**
 * DevDaily database seed.
 *
 * Seeds the *structure* of the product from prisma/curriculum.ts (learning
 * paths, concepts, the prerequisite graph, and achievements), then generates
 * real lesson content for every concept via the AI pipeline (Google Gemini).
 *
 * There is intentionally no placeholder/demo lesson content: a lesson only
 * exists once it has been generated properly. If content generation is not
 * configured or fails, the seed aborts loudly rather than inserting filler.
 *
 * Requires GOOGLE_GENERATIVE_AI_API_KEY in the environment.
 * Run with: npm run db:seed
 */

import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import pg from "pg"
import { z } from "zod"
import { createGoogleGenerativeAI } from "@ai-sdk/google"
import { generateObject } from "ai"
import { pathsData, achievementsData } from "./curriculum"

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

/* ─── Schemas ────────────────────────────────────────────────── */

const lessonContentSchema = z.object({
  problem: z.string().min(80),
  concept: z.string().min(80),
  internals: z.string().min(120),
  production: z.string().min(80),
  mistakes: z.string().min(60),
  interview: z.string().min(80),
  quiz: z
    .array(
      z.object({
        question: z.string(),
        options: z.array(z.string()).length(4),
        correct: z.number().int().min(0).max(3),
      })
    )
    .length(5),
  summary: z.string().min(40),
})
type LessonContent = z.infer<typeof lessonContentSchema>

/* ─── Lesson Content Generation ──────────────────────────────── */

const MODEL_ID = "gemini-3.5-flash"

/**
 * Generate real lesson content for a concept. Throws on failure so the seed
 * aborts instead of persisting incomplete content.
 */
async function generateLessonContent(
  google: ReturnType<typeof createGoogleGenerativeAI>,
  conceptTitle: string,
  pathTitle: string
): Promise<LessonContent> {
  const model = google(MODEL_ID)

  const prompt = `You are an expert software engineering educator. Generate a complete lesson for "${conceptTitle}" in the "${pathTitle}" learning path.

The lesson must follow the DevDaily format:
- problem: Why this concept exists — real-world need (min 80 chars)
- concept: Simple explanation with analogies (min 80 chars)
- internals: Behind-the-scenes flow — this is the most important section (min 120 chars)
- production: How real companies use it — Netflix, Stripe, Google etc. (min 80 chars)
- mistakes: Common mistakes and how to avoid them (min 60 chars)
- interview: Common interview questions and scenarios (min 80 chars)
- quiz: 5 multiple-choice questions, each with 4 options and a correct answer index (0-3)
- summary: Key takeaway in one paragraph (min 40 chars)

Write at a junior-to-mid developer level. Be specific with technical details. Avoid generic statements.`

  const result = await generateObject({
    model,
    schema: lessonContentSchema,
    prompt,
    system: `You are generating content for the concept "${conceptTitle}" in the "${pathTitle}" learning path.`,
  })

  return result.object
}

/* ─── Main Seed ──────────────────────────────────────────────── */

async function main() {
  console.log("🌱  DevDaily Seed\n")

  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY
  if (!apiKey) {
    throw new Error(
      "GOOGLE_GENERATIVE_AI_API_KEY is required to seed lesson content. " +
        "Set it in your environment and re-run. (No placeholder content is used.)"
    )
  }
  const google = createGoogleGenerativeAI({ apiKey })

  // ── Idempotency guard ──
  const existingPaths = await prisma.learningPath.count()
  if (existingPaths > 0) {
    console.log("  ✓ Database already seeded (learning paths exist). Exiting.")
    return
  }

  // ── 1. Seed Learning Paths + Concepts + ConceptEdges ──
  console.log("  ── Learning Paths ──")
  for (const pathData of pathsData) {
    const path = await prisma.learningPath.create({
      data: {
        slug: pathData.slug,
        title: pathData.title,
        description: pathData.description,
        color: pathData.color,
        order: pathData.order,
      },
    })
    console.log(`  ✓ Created path: ${path.title}`)

    // Create concepts for this path
    const createdConcepts: { id: string; order: number }[] = []
    for (const conceptData of pathData.concepts) {
      const concept = await prisma.concept.create({
        data: {
          pathId: path.id,
          title: conceptData.title,
          slug: conceptData.slug,
          order: conceptData.order,
          description: conceptData.description,
        },
      })
      createdConcepts.push({ id: concept.id, order: concept.order })
      console.log(`    ✓ Concept: ${concept.title}`)
    }

    // Create concept edges (prerequisites graph)
    for (const [predIdx, succIdx] of pathData.edges) {
      await prisma.conceptEdge.create({
        data: {
          predecessorId: createdConcepts[predIdx].id,
          successorId: createdConcepts[succIdx].id,
        },
      })
    }
    console.log(`    ✓ ${pathData.edges.length} knowledge graph edges created`)
  }

  // ── 2. Generate Lesson Content (AI pipeline — required) ──
  console.log("\n  ── Lessons ──")
  const allConcepts = await prisma.concept.findMany({
    include: { path: true },
    orderBy: [{ pathId: "asc" }, { order: "asc" }],
  })

  for (const concept of allConcepts) {
    console.log(`  Generating lesson for: ${concept.title} (${MODEL_ID})`)

    let content: LessonContent
    try {
      content = await generateLessonContent(google, concept.title, concept.path.title)
    } catch (error) {
      throw new Error(
        `Lesson content generation failed for "${concept.slug}": ${(error as Error).message}. ` +
          "Seed aborted — no partial/placeholder content was written."
      )
    }

    await prisma.lesson.create({
      data: {
        conceptId: concept.id,
        order: concept.order,
        content: content as object,
        quiz: content.quiz as object,
      },
    })
    console.log(`    ✓ Lesson saved`)
  }

  // ── 3. Seed Achievements ──
  console.log("\n  ── Achievements ──")
  for (const achievement of achievementsData) {
    await prisma.achievement.create({
      data: {
        slug: achievement.slug,
        title: achievement.title,
        description: achievement.description,
        iconName: achievement.iconName,
        xpReward: achievement.xpReward,
        criteria: achievement.criteria as object,
        order: achievement.order,
      },
    })
    console.log(`  ✓ Achievement: ${achievement.title}`)
  }

  console.log("\n✅ Seed complete!")
  console.log(`  Paths: ${pathsData.length}`)
  console.log(`  Concepts: ${allConcepts.length}`)
  console.log(`  Lessons: ${allConcepts.length}`)
  console.log(`  Achievements: ${achievementsData.length}`)
}

main()
  .catch((e) => {
    console.error("Seed failed:", e instanceof Error ? e.message : e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
