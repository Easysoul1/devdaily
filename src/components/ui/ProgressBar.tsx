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
}

export function ProgressBar({
  value,
  max = 100,
  className = "",
  barClassName = "",
  showLabel = false,
  label,
}: ProgressBarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });
  const percentage = Math.round((value / max) * 100);

  return (
    <div ref={ref} className={className}>
      {(showLabel || label) && (
        <div className="flex justify-between items-center mb-2">
          {label && (
            <span className="text-sm font-medium text-[#737373]">{label}</span>
          )}
          {showLabel && (
            <span className="text-sm font-semibold text-[#171717]">
              {percentage}%
            </span>
          )}
        </div>
      )}
      <div className="h-2 bg-[#EEEEF0] rounded-full overflow-hidden">
        <motion.div
          className={`h-full bg-[#171717] rounded-full ${barClassName}`}
          initial={{ width: 0 }}
          animate={isInView ? { width: `${percentage}%` } : { width: 0 }}
          transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1], delay: 0.2 }}
        />
      </div>
    </div>
  );
}
