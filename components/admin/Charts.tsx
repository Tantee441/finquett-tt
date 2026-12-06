type Series = { name: string; color: string; values: number[] };

export function LineChart({ labels, series, format }: { labels: string[]; series: Series[]; format?: (n: number) => string }) {
  const fmt = format ?? ((n: number) => String(Math.round(n)));
  const w = 640;
  const h = 228;
  const padL = 52;
  const padR = 12;
  const padT = 16;
  const padB = 28;
  const max = Math.max(1, ...series.flatMap((s) => s.values));
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;
  const x = (i: number) => padL + (labels.length <= 1 ? innerW / 2 : (i / (labels.length - 1)) * innerW);
  const y = (v: number) => padT + innerH - (v / max) * innerH;
  const label = series.map((s) => `${s.name} ล่าสุด ${fmt(s.values[s.values.length - 1] ?? 0)}`).join(", ");
  return (
    <div className="adm-chart">
      <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label}>
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line x1={padL} x2={w - padR} y1={y(max * t)} y2={y(max * t)} stroke="rgba(15,27,51,.08)" />
            <text x={padL - 8} y={y(max * t) + 4} textAnchor="end" className="adm-axis">
              {fmt(max * t)}
            </text>
          </g>
        ))}
        {series.map((s) => (
          <path
            key={s.name}
            d={s.values.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ")}
            fill="none"
            stroke={s.color}
            strokeWidth={2.5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ))}
        {labels.map((text, i) =>
          i % 5 === 0 || i === labels.length - 1 ? (
            <text key={`${text}-${i}`} x={x(i)} y={h - 6} textAnchor="middle" className="adm-axis">
              {text}
            </text>
          ) : null,
        )}
      </svg>
      <div className="adm-legend">
        {series.map((s) => (
          <span key={s.name}>
            <i style={{ background: s.color }} />
            {s.name}
          </span>
        ))}
      </div>
    </div>
  );
}

export function BarChart({ labels, values, color, format }: { labels: string[]; values: number[]; color: string; format?: (n: number) => string }) {
  const fmt = format ?? ((n: number) => String(Math.round(n)));
  const w = 640;
  const h = 228;
  const padL = 44;
  const padR = 8;
  const padT = 12;
  const padB = 28;
  const max = Math.max(1, ...values);
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;
  const gap = 4;
  const barW = values.length ? (innerW - gap * values.length) / values.length : 0;
  return (
    <div className="adm-chart">
      <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`ล่าสุด ${fmt(values[values.length - 1] ?? 0)}`}>
        <line x1={padL} x2={w - padR} y1={padT + innerH} y2={padT + innerH} stroke="rgba(15,27,51,.08)" />
        {values.map((v, i) => {
          const bh = (v / max) * innerH;
          const x = padL + i * (barW + gap);
          return <rect key={labels[i] ?? i} x={x} y={padT + innerH - bh} width={Math.max(barW, 0)} height={bh} rx={3} fill={color} />;
        })}
        {labels.map((text, i) =>
          i % 5 === 0 || i === labels.length - 1 ? (
            <text key={`${text}-${i}`} x={padL + i * (barW + gap) + barW / 2} y={h - 6} textAnchor="middle" className="adm-axis">
              {text}
            </text>
          ) : null,
        )}
      </svg>
    </div>
  );
}

export function Donut({ parts, center, caption }: { parts: { label: string; value: number; color: string }[]; center: string; caption: string }) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const r = 56;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="adm-donut">
      <svg viewBox="0 0 160 160" role="img" aria-label={parts.map((p) => `${p.label} ${p.value}`).join(", ")}>
        <circle cx="80" cy="80" r={r} fill="none" stroke="rgba(15,27,51,.06)" strokeWidth="18" />
        {parts.map((p) => {
          const len = (p.value / total) * c;
          const node = (
            <circle
              key={p.label}
              cx="80"
              cy="80"
              r={r}
              fill="none"
              stroke={p.color}
              strokeWidth="18"
              strokeDasharray={`${len} ${c - len}`}
              strokeDashoffset={-offset}
              transform="rotate(-90 80 80)"
            />
          );
          offset += len;
          return node;
        })}
        <text x="80" y="78" textAnchor="middle" className="adm-donut-n">
          {center}
        </text>
        <text x="80" y="98" textAnchor="middle" className="adm-axis">
          {caption}
        </text>
      </svg>
      <ul>
        {parts.map((p) => (
          <li key={p.label}>
            <i style={{ background: p.color }} />
            <span>{p.label}</span>
            <b>{p.value}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
