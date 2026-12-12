import { useMemo, useState } from 'react';
import ColumnChart from '../components/ColumnChart';
import BarList from '../components/BarList';
import StatusPill from '../components/StatusPill';
import type { PageProps } from '../App';
import { type Group, groupSum, fmtMoney, fmtMoneyShort, fmtInt, fmtPct, fmtDate } from '../lib/data';

export default function Dashboard({ data, onNavigate }: PageProps) {
  const { orders } = data;
  const years = useMemo(() => [...new Set(orders.map((o) => o.year))].sort(), [orders]);
  const [year, setYear] = useState<number | 'all'>('all');

  const rows = useMemo(
    () => (year === 'all' ? orders : orders.filter((o) => o.year === year)),
    [orders, year],
  );

  const stats = useMemo(() => {
    const revenue = rows.reduce((s, o) => s + o.TotalAmount, 0);
    const delivered = rows.filter((o) => o.OrderStatus === 'Delivered').length;
    const units = rows.reduce((s, o) => s + o.Quantity, 0);
    return {
      orders: rows.length,
      revenue,
      aov: rows.length ? revenue / rows.length : 0,
      delivered: rows.length ? delivered / rows.length : 0,
      units,
      customers: new Set(rows.map((o) => o.CustomerID)).size,
    };
  }, [rows]);

  const quarterly = useMemo(() => {
    const ys = year === 'all' ? years : [year];
    const sums = groupSum(rows, (o) => `${o.year}-Q${o.quarter}`);
    const byKey = new Map(sums.map((s) => [s.label, s]));
    return ys.flatMap((y) =>
      [1, 2, 3, 4].map((q) => {
        const s = byKey.get(`${y}-Q${q}`);
        return {
          label: year === 'all' ? `Q${q} ${y}` : `Q${q}`,
          short: q === 1 ? String(y) : null,
          value: s?.value ?? 0,
          count: s?.count ?? 0,
        };
      }),
    );
  }, [rows, years, year]);

  const sortDesc = (arr: Group[]) => arr.sort((a, b) => b.value - a.value);
  const byCategory = useMemo(() => sortDesc(groupSum(rows, (o) => o.Category)), [rows]);
  const byPayment = useMemo(() => sortDesc(groupSum(rows, (o) => o.PaymentMethod)), [rows]);
  const byStatus = useMemo(
    () => sortDesc(groupSum(rows, (o) => o.OrderStatus, () => 1)),
    [rows],
  );
  const topCities = useMemo(
    () =>
      sortDesc(groupSum(rows, (o) => `${o.City}|${o.State}`))
        .slice(0, 5)
        .map((d) => {
          const [city, state] = d.label.split('|');
          return { ...d, label: city, sub: state };
        }),
    [rows],
  );
  const topProducts = useMemo(
    () =>
      sortDesc(groupSum(rows, (o) => o.ProductName))
        .slice(0, 5),
    [rows],
  );

  const recent = rows.slice(0, 6);

  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">Ringkasan penjualan</p>
          <h1>{fmtInt(orders.length)} order Amazon, dibaca langsung dari 4 tabel 3NF.</h1>
          <p>
            MsOrder digabung dengan MsCustomer, MsProduct, dan MsCity di browser. TotalAmount
            tidak disimpan, jadi dihitung ulang dari Quantity, UnitPrice, Discount, Tax, dan
            ShippingCost.
          </p>
        </div>
        <button type="button" className="hero-btn" onClick={() => onNavigate('schema')}>
          Lihat skema 3NF →
        </button>
      </section>

      <div className="filters" role="group" aria-label="Filter tahun">
        <span className="filter-label">Tahun</span>
        {['all' as const, ...years].map((y) => (
          <button
            key={y}
            type="button"
            className={`chip ${year === y ? 'active' : ''}`}
            onClick={() => setYear(y)}
          >
            {y === 'all' ? 'Semua' : y}
          </button>
        ))}
      </div>

      <section className="stats">
        <article>
          <span>Total order</span>
          <strong>{fmtInt(stats.orders)}</strong>
          <small>{fmtInt(stats.units)} unit · {fmtInt(stats.customers)} customer</small>
        </article>
        <article>
          <span>Total pendapatan</span>
          <strong>{fmtMoneyShort(stats.revenue)}</strong>
          <small>{fmtMoney(stats.revenue)}</small>
        </article>
        <article>
          <span>Rata-rata per order</span>
          <strong>{fmtMoneyShort(stats.aov)}</strong>
          <small>{fmtMoney(stats.aov)}</small>
        </article>
        <article>
          <span>Order terkirim</span>
          <strong>{fmtPct(stats.delivered)}</strong>
          <small>Status Delivered</small>
        </article>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h3>Pendapatan per kuartal</h3>
          <span className="muted">Total TotalAmount per kuartal</span>
        </div>
        <ColumnChart
          data={quarterly}
          format={fmtMoney}
          formatAxis={fmtMoneyShort}
          ariaLabel="Grafik batang pendapatan per kuartal"
        />
      </section>

      <div className="grid-2">
        <section className="panel">
          <div className="panel-head">
            <h3>Pendapatan per kategori</h3>
          </div>
          <BarList data={byCategory} format={fmtMoneyShort} total={stats.revenue} />
        </section>
        <section className="panel">
          <div className="panel-head">
            <h3>Status order</h3>
          </div>
          <BarList
            data={byStatus}
            format={(v) => `${v} order`}
            total={stats.orders}
          />
        </section>
        <section className="panel">
          <div className="panel-head">
            <h3>Top 5 kota</h3>
            <span className="muted">JOIN MsCity → State</span>
          </div>
          <BarList data={topCities} format={fmtMoneyShort} total={stats.revenue} />
        </section>
        <section className="panel">
          <div className="panel-head">
            <h3>Top 5 produk</h3>
            <span className="muted">JOIN MsProduct → ProductName</span>
          </div>
          <BarList data={topProducts} format={fmtMoneyShort} total={stats.revenue} />
        </section>
      </div>

      <div className="grid-2 grid-wide-left">
        <section className="panel">
          <div className="panel-head">
            <h3>Order terbaru</h3>
            <button type="button" className="link" onClick={() => onNavigate('orders')}>
              Lihat semua
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Produk</th>
                  <th>Tanggal</th>
                  <th>Status</th>
                  <th className="num">Total</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((o) => (
                  <tr key={o.key}>
                    <td>
                      <span className="primary-cell">{o.CustomerName}</span>
                      <span className="sub">{o.CustomerID}</span>
                    </td>
                    <td>
                      {o.ProductName}
                      <span className="sub">{o.ProductID}</span>
                    </td>
                    <td>{fmtDate(o.OrderDate)}</td>
                    <td>
                      <StatusPill status={o.OrderStatus} />
                    </td>
                    <td className="num">{fmtMoney(o.TotalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="panel">
          <div className="panel-head">
            <h3>Metode pembayaran</h3>
          </div>
          <BarList data={byPayment} format={fmtMoneyShort} total={stats.revenue} />
        </section>
      </div>
    </>
  );
}
