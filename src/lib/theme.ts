import { Code2, Server, Cloud, Layers } from "lucide-react";

/** Canonical accent color per learning path — the only place categorical color lives. */
export const PATH_COLORS: Record<string, string> = {
  frontend: "var(--color-path-frontend)",
  backend: "var(--color-path-backend)",
  devops: "var(--color-path-devops)",
  "system-design": "var(--color-path-system)",
};

/** Raw hex fallbacks (for SVG fills / inline styles that can't take a var). */
export const PATH_HEX: Record<string, string> = {
  frontend: "#6ea8fe",
  backend: "#4fd1a1",
  devops: "#f0a868",
  "system-design": "#b79cf0",
};

export const PATH_ICONS = {
  frontend: Code2,
  backend: Server,
  devops: Cloud,
  "system-design": Layers,
} as const;

export function pathColor(slugOrName?: string): string {
  if (!slugOrName) return "var(--color-signal)";
  const key = slugOrName.toLowerCase().replace(/\s+/g, "-");
  return PATH_COLORS[key] ?? "var(--color-signal)";
}

export function pathHex(slugOrName?: string): string {
  if (!slugOrName) return "#bef264";
  const key = slugOrName.toLowerCase().replace(/\s+/g, "-");
  return PATH_HEX[key] ?? "#bef264";
}

const DIFFICULTY = {
  beginner: { label: "Beginner", color: "var(--color-ok)" },
  intermediate: { label: "Intermediate", color: "var(--color-warn)" },
  advanced: { label: "Advanced", color: "var(--color-bad)" },
} as const;

export function difficultyMeta(d?: string) {
  const key = (d ?? "intermediate").toLowerCase() as keyof typeof DIFFICULTY;
  return DIFFICULTY[key] ?? DIFFICULTY.intermediate;
}

export function rankFromXP(xp: number): string {
  if (xp >= 10000) return "Master";
  if (xp >= 5000) return "Expert";
  if (xp >= 2000) return "Apprentice";
  if (xp >= 500) return "Learner";
  return "Beginner";
}
