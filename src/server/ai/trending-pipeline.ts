import { createGoogleGenerativeAI } from "@ai-sdk/google"
import { generateObject } from "ai"
import { z } from "zod"

const summarySchema = z.object({
  summary: z.string().min(60),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  tags: z.array(z.string()).max(5),
  lesson: z.object({
    problem: z.string().min(80),
    concept: z.string().min(80),
    internals: z.string().min(120),
    production: z.string().min(60),
    mistakes: z.string().min(60),
    summary: z.string().min(60),
  }),
  quiz: z
    .array(
      z.object({
        question: z.string(),
        options: z.array(z.string()).length(4),
        correct: z.number().int().min(0).max(3),
      })
    )
    .length(5),
})

type TrendingInput = {
  sourceTitle: string
  sourceUrl: string
  description: string | null
  source: string
}

export async function processTrendingTopic(input: TrendingInput) {
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY
  if (!apiKey) return null

  try {
    const google = createGoogleGenerativeAI({ apiKey })
    const model = google("gemini-3.5-flash")

    const prompt = `You are an expert software engineering educator. A trending article/topic was found online.

Title: "${input.sourceTitle}"
Source: ${input.source}
URL: ${input.sourceUrl}
Description: ${input.description || "No description available"}

Your task is to transform this into a structured DevDaily lesson. Follow the format exactly:

1. **summary** (min 60 chars): A concise summary of what this topic teaches.
2. **difficulty**: One of "beginner", "intermediate", or "advanced".
3. **tags** (max 5): Relevant technology tags.
4. **lesson**: Teach the core concept behind this topic in 5 sections:
   - problem: Why this concept exists — the real-world need (min 80 chars)
   - concept: A clear explanation with an analogy (min 80 chars)
   - internals: How it works behind the scenes — this is the most important section (min 120 chars)
   - production: How real companies use it (min 60 chars)
   - mistakes: Common pitfalls (min 60 chars)
   - summary: One-paragraph takeaway (min 60 chars)
5. **quiz**: 5 multiple-choice questions (4 options each, one correct index 0-3)

Write at a junior-to-mid developer level. Be specific. Avoid generic statements.`

    const result = await generateObject({
      model,
      schema: summarySchema,
      prompt,
      system: "You transform trending developer content into structured micro-lessons.",
    })

    return result.object
  } catch (error) {
    console.error(`[trending-pipeline] Failed for "${input.sourceTitle}":`, (error as Error).message)
    return null
  }
}
