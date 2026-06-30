import { auth } from "@/auth"
import { prisma } from "@/server/db"
import { streamText } from "ai"
import { createGoogleGenerativeAI } from "@ai-sdk/google"
import { z } from "zod"

const google = createGoogleGenerativeAI({ apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY || "" })
const model = google("gemini-3.5-flash")

const requestSchema = z.object({
  lessonId: z.string(),
  question: z.string().min(2).max(500),
  mode: z.enum(["simple", "deep"]),
})

export const maxDuration = 30

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  const parsed = requestSchema.safeParse(await req.json())
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const { lessonId, question, mode } = parsed.data

  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { concept: { include: { path: true } } },
  })
  if (!lesson) {
    return Response.json({ error: "Lesson not found" }, { status: 404 })
  }

  const systemPrompt =
    mode === "simple"
      ? `You are a patient tutor explaining software engineering to a junior developer. The user is learning "${lesson.concept.title}" in the "${lesson.concept.path.title}" path. Use simple analogies, avoid jargon unless you explain it, and keep responses under 200 words.`
      : `You are an expert software engineering mentor. The user is learning "${lesson.concept.title}" in the "${lesson.concept.path.title}" path. Provide detailed technical depth — internals, trade-offs, real-world production patterns. Reference specific technologies, benchmarks, or architecture decisions.`

  const result = streamText({
    model,
    system: systemPrompt,
    prompt: `The lesson covered: ${JSON.stringify(lesson.content)}\n\nThe user asks: ${question}`,
  })

  return result.toTextStreamResponse()
}
