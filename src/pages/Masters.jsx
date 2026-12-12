import { useMemo } from 'react';
import DataTable from '../components/DataTable.jsx';
import { PageHead } from './Orders.jsx';
import { groupSum, fmtMoney } from '../lib/data.js';

// Statistik per baris tabel master, dihitung dari MsOrder.
function useOrderStats(orders, keyFn) {
  return useMemo(() => new Map(groupSum(orders, keyFn).map((d) => [d.label, d])), [orders, keyFn]);
}

const byCustomer = (o) => o.CustomerID;
const byProduct = (o) => o.ProductID;
const byCity = (o) => o.City;

const statCols = (stats, id) => [
  {
    key: 'orders',
    label: 'Jumlah order',
    align: 'right',
    sortValue: (r) => stats.get(r[id])?.count ?? 0,
    render: (r) => stats.get(r[id])?.count ?? 0,
  },
  {
    key: 'revenue',
    label: 'Total belanja',
    align: 'right',
    sortValue: (r) => stats.get(r[id])?.value ?? 0,
    render: (r) => fmtMoney(stats.get(r[id])?.value ?? 0),
  },
];

export function Customers({ data }) {
  const stats = useOrderStats(data.orders, byCustomer);
  return (
    <>
      <PageHead
        title="Customer"
        table="MsCustomer"
        desc="Tabel master pelanggan. PK: CustomerID. Di 3NF, CustomerName hanya disimpan sekali di sini."
      />
      <section className="panel">
        <DataTable
          columns={[
            {
              key: 'CustomerID',
              label: 'CustomerID (PK)',
              render: (r) => <span className="primary-cell">{r.CustomerID}</span>,
            },
            { key: 'CustomerName', label: 'CustomerName' },
            ...statCols(stats, 'CustomerID'),
          ]}
          rows={data.customers}
          rowKey={(r) => r.CustomerID}
          searchKeys={['CustomerID', 'CustomerName']}
          placeholder="Cari ID atau nama customer…"
          initialSort={{ key: 'CustomerID', dir: 'asc' }}
        />
      </section>
    </>
  );
}

export function Products({ data }) {
  const stats = useOrderStats(data.orders, byProduct);
  const units = useMemo(() => {
    const m = new Map();
    for (const o of data.orders) m.set(o.ProductID, (m.get(o.ProductID) ?? 0) + o.Quantity);
    return m;
  }, [data.orders]);
  return (
    <>
      <PageHead
        title="Produk"
        table="MsProduct"
        desc="Tabel master produk. PK: ProductID. ProductName dipisah dari MsOrder karena hanya bergantung pada ProductID."
      />
      <section className="panel">
        <DataTable
          columns={[
            {
              key: 'ProductID',
              label: 'ProductID (PK)',
              render: (r) => <span className="primary-cell">{r.ProductID}</span>,
            },
            { key: 'ProductName', label: 'ProductName' },
            ...statCols(stats, 'ProductID'),
            {
              key: 'units',
              label: 'Unit terjual',
              align: 'right',
              sortValue: (r) => units.get(r.ProductID) ?? 0,
              render: (r) => units.get(r.ProductID) ?? 0,
            },
          ]}
          rows={data.products}
          rowKey={(r) => r.ProductID}
          searchKeys={['ProductID', 'ProductName']}
          placeholder="Cari ID atau nama produk…"
          initialSort={{ key: 'ProductID', dir: 'asc' }}
        />
      </section>
    </>
  );
}

export function Cities({ data }) {
  const stats = useOrderStats(data.orders, byCity);
  return (
    <>
      <PageHead
        title="Kota"
        table="MsCity"
        desc="Tabel master kota. PK: City. State dipisah dari MsOrder karena City → State adalah ketergantungan transitif."
      />
      <section className="panel">
        <DataTable
          columns={[
            {
              key: 'City',
              label: 'City (PK)',
              render: (r) => <span className="primary-cell">{r.City}</span>,
            },
            { key: 'State', label: 'State' },
            ...statCols(stats, 'City'),
          ]}
          rows={data.cities}
          rowKey={(r) => r.City}
          searchKeys={['City', 'State']}
          placeholder="Cari kota atau state…"
          initialSort={{ key: 'City', dir: 'asc' }}
        />
      </section>
    </>
  );
}
