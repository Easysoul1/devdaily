import { auth } from "@/auth"
import { prisma } from "@/server/db"
import { NextResponse } from "next/server"
import { z } from "zod"

const voteSchema = z.object({
  explanationId: z.string(),
  vote: z.enum(["up", "down"]),
})

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await req.json()
  const parsed = voteSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid vote" }, { status: 400 })
  }

  const delta = parsed.data.vote === "up" ? 1 : -1

  const explanation = await prisma.conceptExplanation.update({
    where: { id: parsed.data.explanationId },
    data: { votes: { increment: delta } },
  })

  return NextResponse.json({ votes: explanation.votes })
}
