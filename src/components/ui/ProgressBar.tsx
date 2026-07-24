"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

interface ProgressBarProps {
  value: number;
  max?: number;
  className?: string;
  barClassName?: string;
  showLabel?: boolean;
  label?: string;
  /** @default "default" */
  variant?: "default" | "gradient";
}

export function ProgressBar({
  value,
  max = 100,
  className = "",
  barClassName = "",
  showLabel = false,
  label,
  variant = "gradient",
}: ProgressBarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });
  const percentage = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;

  return (
    <div ref={ref} className={className}>
      {(showLabel || label) && (
        <div className="flex justify-between items-center mb-2">
          {label && (
            <span className="text-sm font-medium text-[var(--color-ink-soft)] tnum">
              {label}
            </span>
          )}
          {showLabel && (
            <span className="text-sm font-semibold text-[var(--color-ink)] tnum">
              {percentage}%
            </span>
          )}
        </div>
      )}
      <div className="h-1.5 bg-[var(--color-surface-3)] rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${
            variant === "gradient"
              ? "bg-gradient-to-r from-[var(--color-signal-lo)] to-[var(--color-signal)]"
              : "bg-[var(--color-signal)]"
          } ${barClassName}`}
          initial={{ width: 0 }}
          animate={isInView ? { width: `${percentage}%` } : { width: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
        />
      </div>
    </div>
  );
}
