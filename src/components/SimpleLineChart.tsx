import type { YearlyProjection } from "../lib/projections";

interface Props {
  data: YearlyProjection[];
  height?: number;
}

export default function SimpleLineChart({ data, height = 260 }: Props) {
  if (data.length < 2) return <p className="chart-empty">Not enough data to chart.</p>;

  const maxBalance = Math.max(...data.map((d) => d.balance), 1);
  const width = 640;
  const padding = 48;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  const points = data
    .map((d, i) => {
      const x = padding + (i / (data.length - 1)) * chartWidth;
      const y = padding + chartHeight - (d.balance / maxBalance) * chartHeight;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg
      width="100%"
      viewBox={`0 0 ${width} ${height}`}
      style={{ maxWidth: "100%", background: "#0f172a", borderRadius: 8 }}
      aria-label="Projected portfolio balance over time"
    >
      <polyline
        fill="none"
        stroke="#4ade80"
        strokeWidth="2.5"
        points={points}
      />
      <text x={padding} y={height - 12} fill="#94a3b8" fontSize="12">
        Year 0
      </text>
      <text x={width - padding - 40} y={height - 12} fill="#94a3b8" fontSize="12">
        Year {data[data.length - 1].year}
      </text>
    </svg>
  );
}
