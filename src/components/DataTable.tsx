import { useMemo, useState, type ReactNode } from 'react';

export interface Column<T> {
  key: string;
  label: string;
  render?: (r: T) => ReactNode;
  sortValue?: (r: T) => string | number;
  align?: 'right';
}

type Sort = { key: string; dir: 'asc' | 'desc' };

interface Props<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (r: T) => string;
  searchKeys?: (keyof T & string)[];
  placeholder?: string;
  pageSize?: number;
  toolbar?: ReactNode;
  initialSort?: Sort | null;
}

// Tabel generik: pencarian, sortir per kolom, dan paginasi.
// columns: [{ key, label, render?, sortValue?, align? }]
export default function DataTable<T extends object>({
  columns,
  rows,
  rowKey,
  searchKeys = [],
  placeholder = 'Cari…',
  pageSize = 15,
  toolbar = null,
  initialSort = null,
}: Props<T>) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort | null>(initialSort);
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let out = q
      ? rows.filter((r) => searchKeys.some((k) => String(r[k]).toLowerCase().includes(q)))
      : rows;
    if (sort) {
      const col = columns.find((c) => c.key === sort.key);
      const val = col?.sortValue ?? ((r: T) => (r as Record<string, unknown>)[sort.key]);
      out = [...out].sort((a, b) => {
        const va = val(a);
        const vb = val(b);
        const cmp = typeof va === 'number' && typeof vb === 'number' ? va - vb : String(va).localeCompare(String(vb));
        return sort.dir === 'asc' ? cmp : -cmp;
      });
    }
    return out;
  }, [rows, query, sort, columns, searchKeys]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages - 1);
  const slice = filtered.slice(current * pageSize, current * pageSize + pageSize);

  const toggleSort = (key: string) => {
    setPage(0);
    setSort((s) =>
      s?.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' },
    );
  };

  return (
    <div>
      <div className="table-toolbar">
        {searchKeys.length > 0 && (
          <input
            type="search"
            className="search"
            placeholder={placeholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
          />
        )}
        {toolbar}
        <span className="table-count">{filtered.length} baris</span>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key} className={c.align === 'right' ? 'num' : ''}>
                  <button type="button" className="th-btn" onClick={() => toggleSort(c.key)}>
                    {c.label}
                    <span className="sort-mark" aria-hidden="true">
                      {sort?.key === c.key ? (sort.dir === 'asc' ? '▲' : '▼') : ''}
                    </span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {slice.map((r) => (
              <tr key={rowKey(r)}>
                {columns.map((c) => (
                  <td key={c.key} className={c.align === 'right' ? 'num' : ''}>
                    {c.render ? c.render(r) : String((r as Record<string, unknown>)[c.key] ?? '')}
                  </td>
                ))}
              </tr>
            ))}
            {slice.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="empty">
                  Tidak ada data yang cocok.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="pager">
          <button type="button" disabled={current === 0} onClick={() => setPage(current - 1)}>
            ‹ Sebelumnya
          </button>
          <span>
            Halaman {current + 1} dari {pages}
          </span>
          <button type="button" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>
            Berikutnya ›
          </button>
        </div>
      )}
    </div>
  );
}
