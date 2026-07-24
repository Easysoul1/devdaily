import Link from "next/link";

export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect width="32" height="32" rx="8" fill="var(--color-surface-2)" />
      <path
        d="M4 17.5H10L13 9L19 23L22 15H28"
        stroke="var(--color-signal)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({
  href = "/",
  showWord = true,
  className = "",
}: {
  href?: string;
  showWord?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-2.5 ${className}`}
      aria-label="DevDaily home"
    >
      <LogoMark className="h-8 w-8 transition-transform duration-300 group-hover:scale-105" />
      {showWord && (
        <span className="font-display text-[1.05rem] font-semibold tracking-tight text-[var(--color-ink)]">
          dev<span className="text-[var(--color-signal)]">daily</span>
        </span>
      )}
    </Link>
  );
}
