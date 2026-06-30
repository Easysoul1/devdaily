import { auth } from "@/auth"
import { prisma } from "@/server/db"
import { NextRequest } from "next/server"

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  const filter = req.nextUrl.searchParams.get("path") || "all"

  const wherePath =
    filter === "all" ? {} : { path: { slug: filter } }

  const concepts = await prisma.concept.findMany({
    where: wherePath,
    include: {
      outgoingEdges: { select: { successorId: true } },
      lesson: {
        select: {
          id: true,
          progress: {
            where: { userId: session.user.id },
            select: { completed: true, quizScore: true },
          },
        },
      },
    },
    orderBy: [{ pathId: "asc" }, { order: "asc" }],
  })

  const edges = concepts.flatMap((c) =>
    c.outgoingEdges.map((e) => ({ from: c.id, to: e.successorId }))
  )

  const paths = await prisma.learningPath.findMany({
    select: { id: true, slug: true, title: true, color: true },
  })

  const pathMap = new Map(paths.map((p) => [p.id, p]))

  const nodes = concepts.map((c) => {
    const pathMeta = pathMap.get(c.pathId)
    return {
      id: c.id,
      label: c.title,
      path: pathMeta?.slug || c.pathId,
      pathName: pathMeta?.title || "Unknown",
      pathColor: pathMeta?.color || "#6366F1",
      completed: c.lesson?.progress?.[0]?.completed ?? false,
      connections: c.outgoingEdges.map((e) => e.successorId),
    }
  })

  return Response.json({ nodes, edges, paths })
}
