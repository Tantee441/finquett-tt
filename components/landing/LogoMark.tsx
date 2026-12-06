type Props = { size?: number; className?: string };

/** FINQUETT mark (F + T + rising bars). Decorative: always paired with a text label. */
export function LogoMark({ size = 36, className }: Props) {
  return (
    <svg className={className} viewBox="0 0 120 100" width={size} height={(size * 100) / 120} aria-hidden="true">
      <rect x="10" y="10" width="16" height="80" rx="8" fill="#233C78" />
      <rect x="10" y="10" width="48" height="16" rx="8" fill="#233C78" />
      <rect x="10" y="38" width="36" height="14" rx="7" fill="#233C78" />
      <rect x="62" y="10" width="50" height="16" rx="8" fill="#E87B35" />
      <rect x="79" y="10" width="16" height="80" rx="8" fill="#E87B35" />
      <rect x="31" y="74" width="10" height="16" rx="5" fill="#233C78" />
      <rect x="45" y="62" width="10" height="28" rx="5" fill="#233C78" />
      <rect x="59" y="50" width="10" height="40" rx="5" fill="#233C78" />
      <circle cx="64" cy="38" r="5" fill="#E87B35" />
    </svg>
  );
}
