import { money } from "@/lib/money";

export function RevenueChart({ series }: { series: { day: string; revenue: number }[] }) {
  const max = Math.max(1, ...series.map((s) => s.revenue));
  const W = 640, H = 180, gap = 6, bw = (W - gap * (series.length - 1)) / series.length;
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H + 22}`} className="w-full" role="img" aria-label="Revenue per day">
        {series.map((s, i) => {
          const h = Math.max(2, (s.revenue / max) * H);
          const x = i * (bw + gap);
          return (
            <g key={s.day}>
              <rect x={x} y={H - h} width={bw} height={h} rx={5} fill={s.revenue ? "var(--clay)" : "var(--line)"}>
                <title>{`${s.day}: ${money(s.revenue)}`}</title>
              </rect>
              {i % 2 === 0 && (
                <text x={x + bw / 2} y={H + 16} textAnchor="middle" fontSize="11" fill="var(--mute)">{s.day.slice(8)}</text>
              )}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
