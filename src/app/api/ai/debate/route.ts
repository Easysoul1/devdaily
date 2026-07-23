import { auth } from "@/auth"
import { createGoogleGenerativeAI } from "@ai-sdk/google"
import { streamText } from "ai"
import { prisma } from "@/server/db"

export const maxDuration = 30

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return new Response("Unauthorized", { status: 401 })
  }

  const body = await req.json()
  const { topic } = body as { topic?: string }

  if (!topic) {
    return new Response("Topic required", { status: 400 })
  }

  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY
  if (!apiKey) {
    return new Response("AI not configured", { status: 500 })
  }

  const google = createGoogleGenerativeAI({ apiKey })

  const result = streamText({
    model: google("gemini-3.5-flash"),
    prompt: `Debate the following technical topic from two opposing perspectives:

Topic: "${topic}"

Structure your response as:
## 🔵 FOR (Pro)
Present the strongest arguments in favor of this approach/technology. Be specific with real-world examples and data points.

## 🔴 AGAINST (Con)
Present the strongest arguments against this approach/technology. Be equally specific.

## ⚖️ Resolution
A balanced conclusion explaining when each side is correct, with practical guidance for making the right choice.

Write at a mid-level engineer's comprehension level. Be specific. Use real technologies and scenarios.`,
    system: "You are a technical debate moderator who presents balanced, well-researched arguments for and against engineering topics.",
  })

  return result.toTextStreamResponse()
}
