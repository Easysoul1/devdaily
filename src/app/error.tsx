"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw, Home } from "lucide-react";
import { LogoMark } from "@/components/ui/Logo";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main
      id="main"
      className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-[var(--color-base)] px-6 text-center"
    >
      <div className="pointer-events-none fixed left-1/2 top-1/2 z-0 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[color-mix(in_oklab,var(--color-bad)_7%,transparent)] blur-[130px]" />
      <div className="dotgrid pointer-events-none fixed inset-0 z-0 opacity-50" />

      <div className="relative z-10 flex flex-col items-center">
        <Link href="/" aria-label="DevDaily home" className="mb-10">
          <LogoMark className="h-11 w-11" />
        </Link>

        <p className="font-mono text-sm font-medium tracking-[0.3em] text-[var(--color-bad)]">
          ERROR
        </p>
        <h1 className="mt-4 max-w-md font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
          Something broke on our end
        </h1>
        <p className="mt-3 max-w-sm text-[var(--color-ink-mut)]">
          An unexpected error interrupted this page. You can try again, or head back to your
          dashboard.
        </p>
        {error.digest && (
          <p className="mt-3 font-mono text-xs text-[var(--color-ink-faint)]">
            Ref: {error.digest}
          </p>
        )}

        <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row">
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-signal)] px-5 py-2.5 text-sm font-semibold text-[var(--color-signal-ink)] shadow-[0_8px_24px_-10px_var(--color-signal)] transition-transform hover:-translate-y-0.5"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
            Try again
          </button>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--color-line-strong)] px-5 py-2.5 text-sm font-medium text-[var(--color-ink-soft)] transition-colors hover:text-[var(--color-ink)]"
          >
            <Home className="h-4 w-4" strokeWidth={1.75} />
            Back to dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
