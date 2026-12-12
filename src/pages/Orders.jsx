import { useMemo, useState } from 'react';
import DataTable from '../components/DataTable.jsx';
import StatusPill from '../components/StatusPill.jsx';
import { fmtMoney, fmtDate } from '../lib/data.js';

const STATUSES = ['Semua', 'Delivered', 'Shipped', 'Pending', 'Returned', 'Cancelled'];

export default function Orders({ data }) {
  const [status, setStatus] = useState('Semua');
  const rows = useMemo(
    () => (status === 'Semua' ? data.orders : data.orders.filter((o) => o.OrderStatus === status)),
    [data.orders, status],
  );

  const columns = [
    {
      key: 'CustomerID',
      label: 'Customer',
      render: (o) => (
        <>
          <span className="primary-cell">{o.CustomerName}</span>
          <span className="sub">{o.CustomerID} · PK/FK</span>
        </>
      ),
    },
    {
      key: 'ProductID',
      label: 'Produk',
      render: (o) => (
        <>
          {o.ProductName}
          <span className="sub">{o.ProductID} · PK/FK</span>
        </>
      ),
    },
    {
      key: 'OrderDate',
      label: 'Tanggal',
      render: (o) => (
        <>
          {fmtDate(o.OrderDate)}
          <span className="sub">PK</span>
        </>
      ),
    },
    { key: 'Category', label: 'Kategori' },
    { key: 'Brand', label: 'Brand' },
    { key: 'Quantity', label: 'Qty', align: 'right' },
    { key: 'UnitPrice', label: 'Harga', align: 'right', render: (o) => fmtMoney(o.UnitPrice) },
    {
      key: 'Discount',
      label: 'Diskon',
      align: 'right',
      render: (o) => `${Math.round(o.Discount * 100)}%`,
    },
    {
      key: 'TotalAmount',
      label: 'Total (dihitung)',
      align: 'right',
      render: (o) => <span className="primary-cell">{fmtMoney(o.TotalAmount)}</span>,
    },
    { key: 'PaymentMethod', label: 'Pembayaran' },
    { key: 'OrderStatus', label: 'Status', render: (o) => <StatusPill status={o.OrderStatus} /> },
    {
      key: 'City',
      label: 'Kota',
      render: (o) => (
        <>
          {o.City}, {o.State}
          <span className="sub">{o.Country}</span>
        </>
      ),
    },
    { key: 'SellerID', label: 'Seller' },
  ];

  return (
    <>
      <PageHead
        title="Order"
        table="MsOrder"
        desc="Tabel transaksi dengan composite key (CustomerID, ProductID, OrderDate). Nama customer, nama produk, dan state diambil lewat JOIN ke tabel master."
      />
      <section className="panel">
        <DataTable
          columns={columns}
          rows={rows}
          rowKey={(o) => o.key}
          searchKeys={['CustomerName', 'CustomerID', 'ProductName', 'ProductID', 'City', 'Category', 'Brand', 'SellerID']}
          placeholder="Cari customer, produk, kota, seller…"
          initialSort={{ key: 'OrderDate', dir: 'desc' }}
          toolbar={
            <div className="filters inline" role="group" aria-label="Filter status">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`chip ${status === s ? 'active' : ''}`}
                  onClick={() => setStatus(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          }
        />
      </section>
    </>
  );
}

export function PageHead({ title, table, desc }) {
  return (
    <header className="page-head">
      <div>
        <h1>
          {title} <code className="table-tag">{table}</code>
        </h1>
        <p>{desc}</p>
      </div>
    </header>
  );
}
