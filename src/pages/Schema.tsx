import type { PageProps } from '../App';
import { PageHead } from './Orders';

const SCHEMA = [
  {
    name: 'MsOrder',
    tone: 'orange',
    cols: [
      ['PK, FK', 'CustomerID', 'VARCHAR(10)'],
      ['PK, FK', 'ProductID', 'VARCHAR(6)'],
      ['PK', 'OrderDate', 'DATE'],
      ['', 'Category', 'VARCHAR(30)'],
      ['', 'Brand', 'VARCHAR(30)'],
      ['', 'Quantity', 'INT'],
      ['', 'UnitPrice', 'DECIMAL(10,2)'],
      ['', 'Discount', 'DECIMAL(4,2)'],
      ['', 'Tax', 'DECIMAL(10,2)'],
      ['', 'ShippingCost', 'DECIMAL(10,2)'],
      ['', 'PaymentMethod', 'VARCHAR(30)'],
      ['', 'OrderStatus', 'VARCHAR(20)'],
      ['FK', 'City', 'VARCHAR(50)'],
      ['', 'Country', 'VARCHAR(50)'],
      ['', 'SellerID', 'VARCHAR(10)'],
    ],
  },
  { name: 'MsCustomer', tone: 'blue', cols: [['PK', 'CustomerID', 'VARCHAR(10)'], ['', 'CustomerName', 'VARCHAR(100)']] },
  { name: 'MsProduct', tone: 'green', cols: [['PK', 'ProductID', 'VARCHAR(6)'], ['', 'ProductName', 'VARCHAR(100)']] },
  { name: 'MsCity', tone: 'violet', cols: [['PK', 'City', 'VARCHAR(50)'], ['', 'State', 'CHAR(2)']] },
];

export default function Schema({ data }: PageProps) {
  const counts: Record<string, number> = {
    MsOrder: data.orders.length,
    MsCustomer: data.customers.length,
    MsProduct: data.products.length,
    MsCity: data.cities.length,
  };
  const orphanTotal = data.orphans.customer + data.orphans.product + data.orphans.city;

  return (
    <>
      <PageHead
        title="Skema 3NF"
        table="4 tabel"
        desc="Struktur tabel, relasi, dan pengecekan integritas data yang dimuat dashboard ini."
      />

      <section className="stats">
        {SCHEMA.map((t) => (
          <article key={t.name}>
            <span>{t.name}</span>
            <strong>{counts[t.name]}</strong>
            <small>baris · {t.cols.length} kolom</small>
          </article>
        ))}
      </section>

      <div className="grid-2 grid-wide-left">
        <section className="panel">
          <div className="panel-head">
            <h3>Relasi (Crow's Foot)</h3>
          </div>
          <img className="erd" src="./ERD_3NF_Amazon.png" alt="ERD 3NF: MsCustomer, MsProduct, dan MsCity masing-masing berelasi satu-ke-banyak dengan MsOrder" />
          <ul className="rel-list">
            <li><code>MsCustomer</code> 1 ── 0..N <code>MsOrder</code> lewat CustomerID</li>
            <li><code>MsProduct</code> 1 ── 0..N <code>MsOrder</code> lewat ProductID</li>
            <li><code>MsCity</code> 1 ── 0..N <code>MsOrder</code> lewat City</li>
          </ul>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h3>Cek integritas</h3>
          </div>
          <ul className="checks">
            <Check ok={data.orphans.customer === 0} label="Semua CustomerID di MsOrder ada di MsCustomer" />
            <Check ok={data.orphans.product === 0} label="Semua ProductID di MsOrder ada di MsProduct" />
            <Check ok={data.orphans.city === 0} label="Semua City di MsOrder ada di MsCity" />
            <Check
              ok={new Set(data.orders.map((o) => o.key)).size === data.orders.length}
              label="Composite key (CustomerID, ProductID, OrderDate) unik"
            />
          </ul>
          <p className="note">
            {orphanTotal === 0
              ? 'JOIN keempat tabel menghasilkan kembali seluruh baris order tanpa data yang hilang.'
              : `${orphanTotal} foreign key tidak ditemukan di tabel master.`}
          </p>
          <p className="note">
            <strong>TotalAmount</strong> adalah kolom turunan, jadi tidak disimpan. Rumusnya:
            Quantity × UnitPrice × (1 − Discount) + Tax + ShippingCost.
          </p>
        </section>
      </div>

      <div className="schema-grid">
        {SCHEMA.map((t) => (
          <section key={t.name} className={`panel schema-card tone-${t.tone}`}>
            <h3>{t.name}</h3>
            <table>
              <tbody>
                {t.cols.map(([k, c, type]) => (
                  <tr key={c}>
                    <td className="key">{k}</td>
                    <td className={k.includes('PK') ? 'primary-cell' : ''}>{c}</td>
                    <td className="type">{type}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}
      </div>
    </>
  );
}

function Check({ ok, label }: { ok: boolean; label: string }) {
  return (
    <li>
      <span className={`pill ${ok ? 'pill-good' : 'pill-bad'}`}>
        <span aria-hidden="true">{ok ? '✓' : '✕'}</span> {ok ? 'Lolos' : 'Gagal'}
      </span>
      {label}
    </li>
  );
}
