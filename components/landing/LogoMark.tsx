type Props = { size?: number; className?: string; tone?: "color" | "reverse" | "mono"; label?: string };

/**
 * FINQUETT mark (F + T + rising bars). `size` is the rendered width in px
 * (the design's Logo `size` prop × 1.2). Decorative unless `label` is given.
 */
export function LogoMark({ size = 36, className, tone = "color", label }: Props) {
  const f = tone === "reverse" ? "#FFFFFF" : "#233C78";
  const t = tone === "mono" ? "#233C78" : "#E87B35";
  return (
    <svg
      className={className}
      viewBox="0 0 120 100"
      width={size}
      height={(size * 100) / 120}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <rect x="10" y="10" width="16" height="80" rx="8" fill={f} />
      <rect x="10" y="10" width="48" height="16" rx="8" fill={f} />
      <rect x="10" y="38" width="36" height="14" rx="7" fill={f} />
      <rect x="62" y="10" width="50" height="16" rx="8" fill={t} />
      <rect x="79" y="10" width="16" height="80" rx="8" fill={t} />
      <rect x="31" y="74" width="10" height="16" rx="5" fill={f} />
      <rect x="45" y="62" width="10" height="28" rx="5" fill={f} />
      <rect x="59" y="50" width="10" height="40" rx="5" fill={f} />
      <circle cx="64" cy="38" r="5" fill={t} />
    </svg>
  );
}
