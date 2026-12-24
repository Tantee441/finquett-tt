export function LogoMark({ size = 34, accentFill = "#233C78" }: { size?: number; accentFill?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 1024 1024" aria-hidden="true">
      <rect width="1024" height="1024" rx="225" fill={accentFill} />
      <g transform="translate(133.12 194.56) scale(6.3488)" fill="#fff">
        <rect x="10" y="10" width="16" height="80" rx="8" />
        <rect x="10" y="10" width="48" height="16" rx="8" />
        <rect x="10" y="38" width="36" height="14" rx="7" />
        <rect x="62" y="10" width="50" height="16" rx="8" fill="#E87B35" />
        <rect x="79" y="10" width="16" height="80" rx="8" fill="#E87B35" />
        <rect x="31" y="74" width="10" height="16" rx="5" />
        <rect x="45" y="62" width="10" height="28" rx="5" />
        <rect x="59" y="50" width="10" height="40" rx="5" />
        <circle cx="64" cy="38" r="5" fill="#E87B35" />
      </g>
    </svg>
  );
}

export function LogoMarkOnLight() {
  return (
    <svg viewBox="0 0 1024 1024" aria-hidden="true">
      <rect width="1024" height="1024" rx="225" fill="#F3F6FB" />
      <g transform="translate(133.12 194.56) scale(6.3488)" fill="#233C78">
        <rect x="10" y="10" width="16" height="80" rx="8" />
        <rect x="10" y="10" width="48" height="16" rx="8" />
        <rect x="10" y="38" width="36" height="14" rx="7" />
        <rect x="62" y="10" width="50" height="16" rx="8" fill="#E87B35" />
        <rect x="79" y="10" width="16" height="80" rx="8" fill="#E87B35" />
        <rect x="31" y="74" width="10" height="16" rx="5" />
        <rect x="45" y="62" width="10" height="28" rx="5" />
        <rect x="59" y="50" width="10" height="40" rx="5" />
        <circle cx="64" cy="38" r="5" fill="#E87B35" />
      </g>
    </svg>
  );
}
