"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { pathColor, difficultyMeta } from "@/lib/theme";

/* ── Section container with consistent gutters + max width ── */
export function PageContainer({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-[1180px] px-4 py-8 sm:px-8 sm:py-12", className)}>
      {children}
    </div>
  );
}

/* ── Eyebrow label (mono, tracked) ── */
export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("eyebrow", className)}>{children}</span>;
}

/* ── Neutral / signal chip ── */
export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "signal" | "outline";
  className?: string;
}) {
  const tones = {
    neutral: "bg-[var(--color-surface-2)] text-[var(--color-ink-soft)] border border-[var(--color-line)]",
    signal:
      "bg-[color-mix(in_oklab,var(--color-signal)_14%,transparent)] text-[var(--color-signal-hi)] border border-[color-mix(in_oklab,var(--color-signal)_28%,transparent)]",
    outline: "border border-[var(--color-line-strong)] text-[var(--color-ink-soft)]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

/* ── Colored dot + label for a learning path ── */
export function PathTag({ name, slug, className }: { name: string; slug?: string; className?: string }) {
  const color = pathColor(slug ?? name);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-md border border-[var(--color-line)] bg-[var(--color-surface-2)] px-2.5 py-1 text-xs font-medium text-[var(--color-ink-soft)]",
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
      {name}
    </span>
  );
}

/* ── Difficulty label ── */
export function DifficultyTag({ level, className }: { level?: string; className?: string }) {
  const { label, color } = difficultyMeta(level);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium",
        className
      )}
      style={{
        color,
        borderColor: `color-mix(in oklab, ${color} 30%, transparent)`,
        background: `color-mix(in oklab, ${color} 10%, transparent)`,
      }}
    >
      {label}
    </span>
  );
}

/* ── KPI tile ── */
export function StatTile({
  label,
  value,
  icon: Icon,
  hint,
  accent,
}: {
  label: string;
  value: React.ReactNode;
  icon?: React.ElementType<{ className?: string }>;
  hint?: string;
  accent?: string;
}) {
  const color = accent ?? "var(--color-signal)";
  return (
    <div className="group relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-line)] bg-[var(--color-surface)] p-5 transition-colors duration-300 hover:border-[var(--color-line-strong)]">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-[var(--color-ink-mut)]">
          {label}
        </span>
        {Icon && (
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg"
            style={{ background: `color-mix(in oklab, ${color} 14%, transparent)`, color }}
          >
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <div className="font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] tnum">
        {value}
      </div>
      {hint && <div className="mt-1 text-xs text-[var(--color-ink-mut)]">{hint}</div>}
      <span
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: `linear-gradient(to right, transparent, ${color}, transparent)` }}
      />
    </div>
  );
}

/* ── Empty state ── */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon?: React.ElementType<{ className?: string }>;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="dotgrid flex flex-col items-center justify-center rounded-[var(--radius-xl)] border border-dashed border-[var(--color-line-strong)] px-8 py-16 text-center">
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--color-line)] bg-[var(--color-surface-2)] text-[var(--color-signal)]">
          <Icon className="h-5 w-5" />
        </div>
      )}
      <h3 className="font-display text-lg font-semibold text-[var(--color-ink)]">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-sm text-[var(--color-ink-mut)]">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ── Skeleton block ── */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton", className)} />;
}

/* ── Spotlight card that tracks the cursor ── */
export function SpotlightCard({
  children,
  className,
  hover = true,
}: {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}) {
  return (
    <motion.div
      onMouseMove={(e) => {
        const el = e.currentTarget as HTMLDivElement;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
      whileHover={hover ? { y: -3 } : undefined}
      transition={{ type: "spring", stiffness: 300, damping: 26 }}
      className={cn(
        "spotlight rounded-[var(--radius-xl)] border border-[var(--color-line)] bg-[var(--color-surface)] transition-colors duration-300 hover:border-[var(--color-line-strong)]",
        className
      )}
    >
      {children}
    </motion.div>
  );
}
