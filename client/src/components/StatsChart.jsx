// Simple bar chart drawn with SVG. Keeps the bundle small.
export default function StatsChart({ data }) {
  if (data.length === 0) {
    return <p className="text-sm text-gray-500">No registrations yet.</p>;
  }

  const width = 600;
  const height = 180;
  const padding = 24;
  const maxCount = Math.max(...data.map((d) => d.count), 1);
  const barWidth = (width - padding * 2) / data.length;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="Registrations over time">
      {data.map((point, i) => {
        const barHeight = ((height - padding * 2) * point.count) / maxCount;
        const x = padding + i * barWidth;
        const y = height - padding - barHeight;
        return (
          <g key={point.date}>
            <rect x={x + 4} y={y} width={Math.max(barWidth - 8, 2)} height={barHeight} rx="3" className="fill-indigo-500">
              <title>{`${point.date}: ${point.count}`}</title>
            </rect>
          </g>
        );
      })}
      <line x1={padding} x2={width - padding} y1={height - padding} y2={height - padding} stroke="#d1d5db" />
      <text x={padding} y={height - 6} fontSize="11" fill="#6b7280">{data[0].date}</text>
      <text x={width - padding} y={height - 6} fontSize="11" fill="#6b7280" textAnchor="end">
        {data[data.length - 1].date}
      </text>
    </svg>
  );
}
