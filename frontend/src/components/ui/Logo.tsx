import { useId } from "react";

/**
 * Glifo de TechUniverse: planeta con anillo, plano y de un solo color (currentColor).
 * Misma geometría que public/brand/logo-mark.svg.
 */
export function LogoMark({ className = "size-6" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={`${id}f`}>
          <rect x="0" y="16" width="32" height="16" />
        </clipPath>
        <clipPath id={`${id}b`}>
          <rect x="0" y="0" width="32" height="16" />
        </clipPath>
        <mask id={`${id}p`} maskUnits="userSpaceOnUse" x="-8" y="-8" width="48" height="48">
          <rect x="-8" y="-8" width="48" height="48" fill="#fff" />
          <ellipse cx="16" cy="16" rx="14.5" ry="5.25" fill="none" stroke="#000" strokeWidth="5" clipPath={`url(#${id}f)`} />
        </mask>
        <mask id={`${id}r`} maskUnits="userSpaceOnUse" x="-8" y="-8" width="48" height="48">
          <rect x="-8" y="-8" width="48" height="48" fill="#fff" />
          <circle cx="16" cy="16" r="11" fill="#000" />
        </mask>
      </defs>
      <g transform="rotate(-22 16 16)" fill="none" stroke="currentColor" strokeWidth="2.5">
        <circle cx="16" cy="16" r="9.5" fill="currentColor" stroke="none" mask={`url(#${id}p)`} />
        <ellipse cx="16" cy="16" rx="14.5" ry="5.25" clipPath={`url(#${id}f)`} />
        <ellipse cx="16" cy="16" rx="14.5" ry="5.25" clipPath={`url(#${id}b)`} mask={`url(#${id}r)`} />
      </g>
    </svg>
  );
}

export function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 text-lg font-medium tracking-[-0.01em]">
      <LogoMark className={`size-6 ${inverse ? "text-inv-accent" : "text-accent"}`} />
      TechUniverse
    </span>
  );
}
