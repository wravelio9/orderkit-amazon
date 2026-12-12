import { useEffect, useRef, useState } from 'react';
import type { Group } from '../lib/data';

// Grafik batang vertikal (satu seri) dalam SVG murni, tanpa library chart.
// data: [{ label, short, value, count }]
interface Props {
  data: Group[];
  format: (v: number) => string;
  formatAxis: (v: number) => string;
  height?: number;
  ariaLabel: string;
}

export default function ColumnChart({ data, format, formatAxis, height = 230, ariaLabel }: Props) {
  const [hover, setHover] = useState<number | null>(null);
  // Ukur lebar asli kontainer supaya teks sumbu tidak ikut membesar saat SVG diregangkan.
  const ref = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(640);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([entry]) => setW(Math.max(280, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const H = height;
  const pad = { top: 14, right: 8, bottom: 30, left: 52 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;

  const max = Math.max(...data.map((d) => d.value), 1);
  const step = niceStep(max / 4);
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);

  const band = innerW / data.length;
  const barW = Math.min(24, band * 0.62);
  const y = (v: number) => pad.top + innerH - (v / top) * innerH;
  // Label sumbu X: tampilkan semua jika sedikit, jika banyak hanya label yang punya `short`.
  const dense = data.length > 8;

  const active = hover != null ? data[hover] : null;
  const activeX = hover != null ? pad.left + band * hover + band / 2 : 0;

  return (
    <div className="chart" ref={ref} onPointerLeave={() => setHover(null)}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.left} x2={W - pad.right} y1={y(t)} y2={y(t)} className="grid" />
            <text x={pad.left - 8} y={y(t)} className="axis" textAnchor="end" dominantBaseline="middle">
              {formatAxis(t)}
            </text>
          </g>
        ))}

        {data.map((d, i) => {
          const cx = pad.left + band * i + band / 2;
          const x = cx - barW / 2;
          const yTop = y(d.value);
          const h = pad.top + innerH - yTop;
          return (
            <g key={d.label}>
              <path
                d={roundedTop(x, yTop, barW, h, Math.min(4, h))}
                className={`bar ${hover === i ? 'is-hover' : ''}`}
              />
              {(!dense || d.short) && (
                <text x={cx} y={H - 10} className="axis" textAnchor="middle">
                  {dense ? d.short : d.label}
                </text>
              )}
              {/* area hover lebih besar dari batangnya */}
              <rect
                x={pad.left + band * i}
                y={pad.top}
                width={band}
                height={innerH}
                className="hit"
                tabIndex={0}
                aria-label={`${d.label}: ${format(d.value)}`}
                onPointerEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
              />
            </g>
          );
        })}
      </svg>

      {active && (
        <div
          className="tooltip"
          style={{ left: activeX, top: y(active.value) }}
        >
          <strong>{format(active.value)}</strong>
          <span>{active.label}</span>
          <span>{active.count} order</span>
        </div>
      )}
    </div>
  );
}

function roundedTop(x: number, y: number, w: number, h: number, r: number) {
  if (h <= 0) return '';
  return `M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h} Z`;
}

function niceStep(raw: number) {
  const pow = 10 ** Math.floor(Math.log10(raw));
  const n = raw / pow;
  const nice = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return nice * pow;
}
