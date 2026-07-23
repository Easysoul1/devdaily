"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2, BookOpen, RotateCcw, ChevronRight } from "lucide-react"

type ReviewItem = {
  id: string
  dueAt: string
  lesson: {
    id: string
    order: number
    concept: { title: string; path: { slug: string } }
  }
}

export default function ReviewPage() {
  const router = useRouter()
  const [reviews, setReviews] = useState<ReviewItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/review")
      .then((res) => res.json())
      .then((data) => setReviews(data.reviews || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#2563EB] animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 rounded-xl bg-[#2563EB]/20 flex items-center justify-center">
            <RotateCcw className="w-5 h-5 text-[#2563EB]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#FAFAFA]">Spaced Repetition</h1>
            <p className="text-sm text-[#A3A3A3]">Review past lessons to strengthen retention</p>
          </div>
        </div>

        {reviews.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-7 h-7 text-[#525252]" />
            </div>
            <p className="text-[#A3A3A3] text-lg">All caught up!</p>
            <p className="text-[#525252] text-sm mt-1">No lessons due for review right now</p>
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((review) => (
              <button
                key={review.id}
                onClick={() => router.push(`/lesson?id=${review.lesson.id}`)}
                className="w-full text-left rounded-2xl bg-white/[0.03] border border-white/10 hover:border-white/20 transition-all p-5 group"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-semibold uppercase text-[#2563EB] bg-[#2563EB]/10 px-2 py-0.5 rounded-md">
                        {review.lesson.concept.path.slug}
                      </span>
                    </div>
                    <p className="text-[#FAFAFA] font-semibold truncate">{review.lesson.concept.title}</p>
                    <p className="text-xs text-[#525252] mt-1">
                      Due {new Date(review.dueAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#525252] group-hover:text-[#FAFAFA] transition-colors shrink-0" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
