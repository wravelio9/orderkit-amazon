import { parseCsv } from './csv.js';

// Empat tabel hasil normalisasi 3NF. File CSV ada di public/data/.
export const TABLES = ['MsOrder', 'MsCustomer', 'MsProduct', 'MsCity'];

const round2 = (n) => Math.round(n * 100) / 100;

async function fetchTable(name) {
  const res = await fetch(`./data/${name}.csv`);
  if (!res.ok) throw new Error(`Gagal memuat ${name}.csv (HTTP ${res.status})`);
  return parseCsv(await res.text());
}

// Memuat keempat tabel, lalu melakukan JOIN di sisi browser:
// MsOrder ⋈ MsCustomer (CustomerID) ⋈ MsProduct (ProductID) ⋈ MsCity (City).
// TotalAmount tidak disimpan di 3NF, jadi dihitung ulang di sini.
export async function loadData() {
  const [orderRows, customers, products, cities] = await Promise.all(TABLES.map(fetchTable));

  const customerById = new Map(customers.map((c) => [c.CustomerID, c]));
  const productById = new Map(products.map((p) => [p.ProductID, p]));
  const cityByName = new Map(cities.map((c) => [c.City, c]));

  const orphans = { customer: 0, product: 0, city: 0 };

  const orders = orderRows.map((r) => {
    const quantity = Number(r.Quantity);
    const unitPrice = Number(r.UnitPrice);
    const discount = Number(r.Discount);
    const tax = Number(r.Tax);
    const shippingCost = Number(r.ShippingCost);
    const subtotal = quantity * unitPrice * (1 - discount);
    const [year, month] = r.OrderDate.split('-').map(Number);

    const customer = customerById.get(r.CustomerID);
    const product = productById.get(r.ProductID);
    const city = cityByName.get(r.City);
    if (!customer) orphans.customer++;
    if (!product) orphans.product++;
    if (!city) orphans.city++;

    return {
      ...r,
      key: `${r.CustomerID}|${r.ProductID}|${r.OrderDate}`,
      Quantity: quantity,
      UnitPrice: unitPrice,
      Discount: discount,
      Tax: tax,
      ShippingCost: shippingCost,
      TotalAmount: round2(subtotal + tax + shippingCost),
      CustomerName: customer?.CustomerName ?? '—',
      ProductName: product?.ProductName ?? '—',
      State: city?.State ?? '—',
      year,
      quarter: Math.ceil(month / 3),
    };
  });

  orders.sort((a, b) => b.OrderDate.localeCompare(a.OrderDate));

  return { orders, customers, products, cities, orphans };
}

// ---------- helper agregasi ----------

export function groupSum(rows, keyFn, valueFn = (r) => r.TotalAmount) {
  const map = new Map();
  for (const r of rows) {
    const k = keyFn(r);
    const cur = map.get(k) ?? { label: k, value: 0, count: 0 };
    cur.value += valueFn(r);
    cur.count += 1;
    map.set(k, cur);
  }
  return [...map.values()].map((d) => ({ ...d, value: round2(d.value) }));
}

export const fmtMoney = (n) =>
  '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const fmtMoneyShort = (n) => {
  if (n >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M';
  if (n >= 1e3) return '$' + (n / 1e3).toFixed(1) + 'K';
  return '$' + n.toFixed(0);
};

export const fmtInt = (n) => n.toLocaleString('en-US');

export const fmtPct = (n) => (n * 100).toFixed(1) + '%';

export const fmtDate = (iso) => {
  const [y, m, d] = iso.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${Number(d)} ${months[Number(m) - 1]} ${y}`;
};

export const STATUS_TONE = {
  Delivered: 'good',
  Shipped: 'info',
  Pending: 'warn',
  Returned: 'warn',
  Cancelled: 'bad',
};
