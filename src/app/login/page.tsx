"use client";

import { useState, useCallback, Suspense } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Mail, Lock, Eye, EyeOff, Loader2, ArrowLeft, AlertCircle } from "lucide-react";
import { LogoMark } from "@/components/ui/Logo";

export default function LoginPageWrapper() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[100dvh] items-center justify-center bg-[var(--color-base)]">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--color-signal)]" />
        </div>
      }
    >
      <LoginPage />
    </Suspense>
  );
}

function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError("");

      if (!email || !password) {
        setError("Please enter your email and password.");
        return;
      }

      setIsSubmitting(true);

      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      setIsSubmitting(false);

      if (result?.error) {
        setError("Invalid email or password. Please try again.");
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    },
    [email, password, callbackUrl, router],
  );

  const handleSocialSignIn = (provider: string) => {
    signIn(provider, { callbackUrl });
  };

  const fieldClass =
    "w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-surface-2)] py-3 text-sm text-[var(--color-ink)] placeholder-[var(--color-ink-faint)] transition-colors focus:border-[var(--color-signal)] focus:outline-none focus:ring-2 focus:ring-[color-mix(in_oklab,var(--color-signal)_35%,transparent)] disabled:opacity-50";

  return (
    <div className="relative flex min-h-[100dvh] flex-col overflow-hidden bg-[var(--color-base)]">
      {/* Ambient glow + dot grid */}
      <div className="pointer-events-none fixed left-1/2 top-1/3 z-0 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[color-mix(in_oklab,var(--color-signal)_9%,transparent)] blur-[130px]" />
      <div className="dotgrid pointer-events-none fixed inset-0 z-0 opacity-60" />

      {/* Header */}
      <header className="relative z-10 flex h-16 items-center justify-between px-4 sm:h-20 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5" aria-label="DevDaily home">
          <LogoMark className="h-8 w-8" />
          <span className="font-display text-lg font-semibold tracking-tight text-[var(--color-ink)]">
            dev<span className="text-[var(--color-signal)]">daily</span>
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-[var(--color-ink-mut)] sm:inline">New here?</span>
          <Link
            href="/onboarding"
            className="text-sm font-medium text-[var(--color-signal-hi)] transition-colors hover:text-[var(--color-signal)]"
          >
            Start free
          </Link>
        </div>
      </header>

      <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-12">
        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="rounded-[var(--radius-xl)] border border-[var(--color-line)] bg-[color-mix(in_oklab,var(--color-surface)_88%,transparent)] p-8 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-10">
            <motion.div
              className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-surface-2)] ring-1 ring-[var(--color-line-strong)]"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
            >
              <LogoMark className="h-7 w-7" />
            </motion.div>

            <motion.h1
              className="font-display text-2xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-3xl"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.4 }}
            >
              Welcome back
            </motion.h1>
            <motion.p
              className="mb-8 mt-2 text-[var(--color-ink-mut)]"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.4 }}
            >
              Sign in to pick up your streak where you left it.
            </motion.p>

            {error && (
              <motion.div
                className="mb-6 flex items-center gap-2 rounded-xl border border-[color-mix(in_oklab,var(--color-bad)_35%,transparent)] bg-[color-mix(in_oklab,var(--color-bad)_10%,transparent)] p-3 text-sm text-[var(--color-bad)]"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="login-email" className="mb-1.5 block text-sm font-medium text-[var(--color-ink-soft)]">
                  Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-faint)]" strokeWidth={1.75} />
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    disabled={isSubmitting}
                    className={`${fieldClass} pl-10 pr-4`}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="login-password" className="block text-sm font-medium text-[var(--color-ink-soft)]">
                    Password
                  </label>
                  <button type="button" className="text-xs text-[var(--color-ink-faint)] transition-colors hover:text-[var(--color-ink-mut)]">
                    Forgot?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-faint)]" strokeWidth={1.75} />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    disabled={isSubmitting}
                    className={`${fieldClass} pl-10 pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--color-ink-faint)] transition-colors hover:text-[var(--color-ink-soft)]"
                    tabIndex={-1}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" strokeWidth={1.75} /> : <Eye className="h-4 w-4" strokeWidth={1.75} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-signal)] py-3 text-sm font-semibold text-[var(--color-signal-ink)] shadow-[0_8px_24px_-10px_var(--color-signal)] transition-transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                    Signing in
                  </>
                ) : (
                  "Sign in"
                )}
              </button>
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[var(--color-line)]" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-[var(--color-surface)] px-3 text-xs text-[var(--color-ink-faint)]">or continue with</span>
              </div>
            </div>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleSocialSignIn("google")}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-[var(--color-line-strong)] bg-[var(--color-surface-2)] py-2.5 text-sm font-medium text-[var(--color-ink-soft)] transition-colors hover:text-[var(--color-ink)] disabled:opacity-50"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Google
            </button>
          </div>

          <p className="mt-6 text-center text-sm text-[var(--color-ink-mut)]">
            Don&apos;t have an account?{" "}
            <Link href="/onboarding" className="font-medium text-[var(--color-signal-hi)] transition-colors hover:text-[var(--color-signal)]">
              Create one free
            </Link>
          </p>

          <Link
            href="/"
            className="mx-auto mt-4 flex w-fit items-center gap-1.5 text-xs text-[var(--color-ink-faint)] transition-colors hover:text-[var(--color-ink-mut)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            Back to home
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
