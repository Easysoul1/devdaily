import { auth } from "@/auth"
import { prisma } from "@/server/db"
import { NextResponse } from "next/server"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const topics = await prisma.trendingTopic.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  })

  return NextResponse.json({ topics })
}
