import { LogoMark } from "@/components/ui/Logo";

export default function Loading() {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-[var(--color-base)]">
      <LogoMark className="h-10 w-10 animate-pulse" />
      <div className="flex items-center gap-2 text-sm text-[var(--color-ink-mut)]">
        <span className="pulse-dot h-2 w-2 rounded-full bg-[var(--color-signal)]" />
        Loading
      </div>
    </div>
  );
}
