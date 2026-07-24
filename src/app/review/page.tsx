"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, RotateCcw, ChevronRight } from "lucide-react";
import { AppShell } from "@/components/ui/AppShell";
import { PageContainer, EmptyState, Skeleton, PathTag } from "@/components/ui/primitives";

type ReviewItem = {
  id: string;
  dueAt: string;
  lesson: {
    id: string;
    order: number;
    concept: { title: string; path: { slug: string } };
  };
};

export default function ReviewPage() {
  const router = useRouter();
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/review")
      .then((res) => res.json())
      .then((data) => setReviews(data.reviews || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell title="Review">
      <PageContainer className="max-w-3xl">
        <div className="mb-8 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--color-line)] bg-[var(--color-surface-2)] text-[var(--color-signal)]">
            <RotateCcw className="h-5 w-5" strokeWidth={1.75} />
          </span>
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--color-ink)]">
              Spaced review
            </h1>
            <p className="mt-0.5 text-sm text-[var(--color-ink-mut)]">
              Concepts resurface right before you&apos;d forget them.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-[86px] w-full rounded-[var(--radius-xl)]" />
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="Nothing due today"
            description="Every concept you've learned is still fresh. Check back tomorrow — review items surface on their own schedule."
          />
        ) : (
          <div className="space-y-3">
            {reviews.map((review) => (
              <button
                key={review.id}
                onClick={() => router.push(`/lesson?id=${review.lesson.id}`)}
                className="group w-full rounded-[var(--radius-xl)] border border-[var(--color-line)] bg-[var(--color-surface)] p-5 text-left transition-colors hover:border-[var(--color-line-strong)]"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <PathTag name={review.lesson.concept.path.slug} slug={review.lesson.concept.path.slug} />
                    <p className="mt-2 truncate font-medium text-[var(--color-ink)]">
                      {review.lesson.concept.title}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-ink-faint)]">
                      Due{" "}
                      {new Date(review.dueAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-[var(--color-ink-faint)] transition-all group-hover:translate-x-0.5 group-hover:text-[var(--color-ink)]" />
                </div>
              </button>
            ))}
          </div>
        )}
      </PageContainer>
    </AppShell>
  );
}