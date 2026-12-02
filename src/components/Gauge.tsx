type Props = { value: number; size?: number; label?: string };

export default function Gauge({ value, size = 150, label = 'EDGE PROBABILITY' }: Props) {
  const pct = Math.max(0, Math.min(100, Math.round(value * 100)));
  const r = size / 2 - 14;
  const c = size / 2;
  const circ = 2 * Math.PI * r;
  // 270 degree arc
  const arc = 0.75;
  const dash = circ * arc;
  const filled = dash * (pct / 100);
  const color = pct >= 70 ? 'var(--color-up)' : pct >= 50 ? 'var(--color-gold)' : pct >= 35 ? 'var(--color-amber)' : 'var(--color-down)';

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size} style={{ transform: 'rotate(135deg)' }}>
        <circle cx={c} cy={c} r={r} fill="none" stroke="#17202f" strokeWidth={10}
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" />
        <circle cx={c} cy={c} r={r} fill="none" stroke={color} strokeWidth={10}
          strokeDasharray={`${filled} ${circ}`} strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.9s cubic-bezier(.2,.8,.2,1)', filter: `drop-shadow(0 0 6px ${color})` }} />
      </svg>
      <div style={{ marginTop: -size / 2 - 10 }} className="flex flex-col items-center pointer-events-none">
        <span className="font-display font-extrabold tnum" style={{ fontSize: size * 0.3, color, lineHeight: 1 }}>{pct}</span>
        <span className="text-[10px] text-faint tracking-[0.2em] mt-1">{label}</span>
      </div>
    </div>
  );
}
