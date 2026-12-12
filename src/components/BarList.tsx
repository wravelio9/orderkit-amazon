import { useState } from 'react';
import type { Group } from '../lib/data';

// Daftar batang horizontal dengan label langsung (nilai tertulis di setiap baris),
// plus tooltip saat hover/fokus untuk detail tambahan.
// data: [{ label, sub?, value, count }]
interface Props {
  data: Group[];
  format: (v: number) => string;
  total?: number;
  unit?: string;
}

export default function BarList({ data, format, total, unit = 'order' }: Props) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <ul className="barlist" onPointerLeave={() => setHover(null)}>
      {data.map((d, i) => (
        <li
          key={d.label}
          className={hover === i ? 'is-hover' : ''}
          tabIndex={0}
          onPointerEnter={() => setHover(i)}
          onFocus={() => setHover(i)}
          onBlur={() => setHover(null)}
        >
          <div className="barlist-head">
            <span className="barlist-label">
              {d.label}
              {d.sub && <span className="sub-inline">{d.sub}</span>}
            </span>
            <span className="barlist-value">{format(d.value)}</span>
          </div>
          <div className="barlist-track">
            <div className="barlist-fill" style={{ width: `${(d.value / max) * 100}%` }} />
          </div>
          {hover === i && (
            <div className="tooltip tooltip-inline">
              <strong>{format(d.value)}</strong>
              <span>
                {d.count} {unit}
                {total ? ` · ${((d.value / total) * 100).toFixed(1)}% dari total` : ''}
              </span>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
