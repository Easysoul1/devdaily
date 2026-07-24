"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  BookOpen,
  Zap,
  TrendingUp,
  RotateCcw,
  Share2,
  Settings,
  Flame,
  Menu,
  X,
} from "lucide-react";
import { LogoMark } from "@/components/ui/Logo";

const NAV = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
  { label: "Today's lesson", icon: BookOpen, href: "/lesson" },
  { label: "Trending", icon: Zap, href: "/trending" },
  { label: "Progress", icon: TrendingUp, href: "/progress" },
  { label: "Review", icon: RotateCcw, href: "/review" },
  { label: "Knowledge graph", icon: Share2, href: "/knowledge-graph" },
  { label: "Settings", icon: Settings, href: "/settings" },
];

interface AppShellProps {
  children: React.ReactNode;
  /** Small identifier shown top-left (page title). */
  title?: string;
  /** Optional live stats for the top bar. */
  streak?: number;
  xp?: number;
  /** Optional node rendered at the right of the top bar. */
  action?: React.ReactNode;
}

export function AppShell({ children, title, streak, xp, action }: AppShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    pathname === href || (href !== "/dashboard" && pathname?.startsWith(href));

  return (
    <div className="relative min-h-[100dvh]">
      {/* ── Desktop rail: icon-first, expands on hover ── */}
      <motion.aside
        initial={false}
        whileHover="open"
        className="group fixed inset-y-0 left-0 z-[var(--z-header)] hidden flex-col border-r border-[var(--color-line)] bg-[color-mix(in_oklab,var(--color-surface)_80%,transparent)] backdrop-blur-xl md:flex"
        variants={{ open: { width: 232 } }}
        animate={{ width: 76 }}
        transition={{ type: "spring", stiffness: 260, damping: 30 }}
      >
        <div className="flex h-16 items-center gap-3 overflow-hidden px-[22px]">
          <Link href="/" aria-label="DevDaily home" className="shrink-0">
            <LogoMark className="h-8 w-8" />
          </Link>
          <span className="whitespace-nowrap font-display text-[1.05rem] font-semibold tracking-tight opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            dev<span className="text-[var(--color-signal)]">daily</span>
          </span>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center gap-3 overflow-hidden rounded-xl px-[13px] py-2.5 text-sm font-medium transition-colors duration-200 ${
                  active
                    ? "text-[var(--color-ink)]"
                    : "text-[var(--color-ink-mut)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-2)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="rail-active"
                    className="absolute inset-0 rounded-xl bg-[var(--color-surface-2)] ring-1 ring-inset ring-[var(--color-line-strong)]"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                {active && (
                  <span className="absolute left-0 top-1/2 h-5 w-[2.5px] -translate-y-1/2 rounded-full bg-[var(--color-signal)]" />
                )}
                <item.icon
                  className={`relative z-10 h-[18px] w-[18px] shrink-0 ${
                    active ? "text-[var(--color-signal)]" : ""
                  }`}
                  strokeWidth={1.75}
                />
                <span className="relative z-10 whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[var(--color-line)] p-3">
          <div className="flex items-center gap-3 overflow-hidden rounded-xl px-[9px] py-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-signal)] font-mono text-xs font-bold text-[var(--color-signal-ink)]">
              D
            </div>
            <div className="whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              <div className="text-sm font-medium text-[var(--color-ink)]">
                Your desk
              </div>
              <div className="text-xs text-[var(--color-ink-mut)]">
                keep the streak
              </div>
            </div>
          </div>
        </div>
      </motion.aside>

      {/* ── Mobile top bar ── */}
      <div className="fixed inset-x-0 top-0 z-[var(--z-header)] flex h-14 items-center justify-between border-b border-[var(--color-line)] bg-[color-mix(in_oklab,var(--color-base)_88%,transparent)] px-4 backdrop-blur-xl md:hidden">
        <Link href="/" className="flex items-center gap-2" aria-label="DevDaily home">
          <LogoMark className="h-7 w-7" />
          <span className="font-display text-base font-semibold tracking-tight">
            dev<span className="text-[var(--color-signal)]">daily</span>
          </span>
        </Link>
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-lg p-2 text-[var(--color-ink-soft)] transition-colors hover:bg-[var(--color-surface-2)]"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="fixed inset-x-0 top-14 z-[var(--z-sticky)] border-b border-[var(--color-line)] bg-[color-mix(in_oklab,var(--color-base)_96%,transparent)] p-3 backdrop-blur-xl md:hidden"
          >
            {NAV.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
                    active
                      ? "bg-[var(--color-surface-2)] text-[var(--color-ink)]"
                      : "text-[var(--color-ink-mut)]"
                  }`}
                >
                  <item.icon
                    className={`h-[18px] w-[18px] ${active ? "text-[var(--color-signal)]" : ""}`}
                    strokeWidth={1.75}
                  />
                  {item.label}
                </Link>
              );
            })}
          </motion.nav>
        )}
      </AnimatePresence>

      {/* ── Content column ── */}
      <div className="pt-14 md:pl-[76px] md:pt-0">
        <header className="sticky top-14 z-[var(--z-sticky)] hidden items-center justify-between gap-4 border-b border-[var(--color-line)] bg-[color-mix(in_oklab,var(--color-base)_70%,transparent)] px-6 py-4 backdrop-blur-xl md:top-0 md:flex lg:px-10">
          <div className="flex items-baseline gap-3">
            {title && (
              <h1 className="font-display text-xl font-semibold tracking-tight text-[var(--color-ink)]">
                {title}
              </h1>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            {typeof streak === "number" && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-line)] bg-[var(--color-surface-2)] px-3 py-1.5 text-sm font-semibold">
                <Flame className="h-3.5 w-3.5 text-[var(--color-signal)]" />
                <span className="tnum">{streak}</span>
                <span className="font-normal text-[var(--color-ink-mut)]">
                  day{streak === 1 ? "" : "s"}
                </span>
              </span>
            )}
            {typeof xp === "number" && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-line)] bg-[var(--color-surface-2)] px-3 py-1.5 text-sm font-semibold">
                <span className="tnum">{xp.toLocaleString()}</span>
                <span className="font-normal text-[var(--color-ink-mut)]">XP</span>
              </span>
            )}
            {action}
          </div>
        </header>

        <main id="main">{children}</main>
      </div>
    </div>
  );
}
