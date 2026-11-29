/** Rivojlanish ko‘rsatkichlari uchun "o‘rgimchak to‘ri" diagrammasi (1–5 shkala). */
export function Radar({ axes, series, size = 280 }: { axes: string[]; series: { label: string; values: number[]; color: string }[]; size?: number }) {
  const c = 50;
  const R = 36;
  const n = axes.length;
  const pt = (i: number, v: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const r = (v / 5) * R;
    return [c + r * Math.cos(a), c + r * Math.sin(a)];
  };
  const ring = (v: number) => axes.map((_, i) => pt(i, v).join(",")).join(" ");

  return (
    <div className="cab-radar">
      <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={series.map((s) => `${s.label}: ${axes.map((a, i) => `${a} ${s.values[i]}`).join(", ")}`).join("; ")}>
        {[1, 2, 3, 4, 5].map((v) => (
          <polygon key={v} points={ring(v)} fill="none" stroke="#E3E8F4" strokeWidth="0.5" />
        ))}
        {axes.map((_, i) => {
          const [x, y] = pt(i, 5);
          return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="#E3E8F4" strokeWidth="0.5" />;
        })}
        {series.map((s) => (
          <polygon key={s.label} points={s.values.map((v, i) => pt(i, v).join(",")).join(" ")} fill={s.color} fillOpacity="0.18" stroke={s.color} strokeWidth="1.2" strokeLinejoin="round" />
        ))}
        {axes.map((a, i) => {
          const [x, y] = pt(i, 6.3);
          return (
            <text key={a} x={x} y={y} fontSize="4.2" fontWeight="800" fill="#4A5478" textAnchor={Math.abs(x - c) < 2 ? "middle" : x > c ? "start" : "end"} dominantBaseline="middle">
              {a}
            </text>
          );
        })}
      </svg>
      <ul className="cab-legend cab-legend--row">
        {series.map((s) => (
          <li key={s.label}>
            <span className="cab-legend__dot" style={{ background: s.color }} />
            {s.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
