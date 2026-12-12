import { parseCsv } from './csv';

// Empat tabel hasil normalisasi 3NF. File CSV ada di public/data/.
export const TABLES = ['MsOrder', 'MsCustomer', 'MsProduct', 'MsCity'] as const;

type Row = Record<string, string>;

export interface Customer { CustomerID: string; CustomerName: string }
export interface Product { ProductID: string; ProductName: string }
export interface City { City: string; State: string }

export interface Order {
  CustomerID: string;
  ProductID: string;
  OrderDate: string;
  Category: string;
  Brand: string;
  PaymentMethod: string;
  OrderStatus: string;
  City: string;
  Country: string;
  SellerID: string;
  key: string;
  Quantity: number;
  UnitPrice: number;
  Discount: number;
  Tax: number;
  ShippingCost: number;
  TotalAmount: number;
  CustomerName: string;
  ProductName: string;
  State: string;
  year: number;
  quarter: number;
}

export interface Data {
  orders: Order[];
  customers: Customer[];
  products: Product[];
  cities: City[];
  orphans: { customer: number; product: number; city: number };
}

export interface Group { label: string; sub?: string; short?: string | null; value: number; count: number }

const round2 = (n: number) => Math.round(n * 100) / 100;

async function fetchTable(name: string): Promise<Row[]> {
  const res = await fetch(`./data/${name}.csv`);
  if (!res.ok) throw new Error(`Gagal memuat ${name}.csv (HTTP ${res.status})`);
  return parseCsv(await res.text());
}

// Memuat keempat tabel, lalu melakukan JOIN di sisi browser:
// MsOrder ⋈ MsCustomer (CustomerID) ⋈ MsProduct (ProductID) ⋈ MsCity (City).
// TotalAmount tidak disimpan di 3NF, jadi dihitung ulang di sini.
export async function loadData(): Promise<Data> {
  const [orderRows, customerRows, productRows, cityRows] = await Promise.all(TABLES.map(fetchTable));
  // shortcut: CSV columns are trusted to match the interfaces, no runtime validation.
  const customers = customerRows as unknown as Customer[];
  const products = productRows as unknown as Product[];
  const cities = cityRows as unknown as City[];

  const customerById = new Map(customers.map((c) => [c.CustomerID, c]));
  const productById = new Map(products.map((p) => [p.ProductID, p]));
  const cityByName = new Map(cities.map((c) => [c.City, c]));

  const orphans = { customer: 0, product: 0, city: 0 };

  const orders: Order[] = orderRows.map((r) => {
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
      ...(r as unknown as Order),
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

export function groupSum<T>(
  rows: T[],
  keyFn: (r: T) => string,
  valueFn: (r: T) => number = (r) => (r as Order).TotalAmount,
): Group[] {
  const map = new Map<string, Group>();
  for (const r of rows) {
    const k = keyFn(r);
    const cur = map.get(k) ?? { label: k, value: 0, count: 0 };
    cur.value += valueFn(r);
    cur.count += 1;
    map.set(k, cur);
  }
  return [...map.values()].map((d) => ({ ...d, value: round2(d.value) }));
}

export const fmtMoney = (n: number) =>
  '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const fmtMoneyShort = (n: number) => {
  if (n >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M';
  if (n >= 1e3) return '$' + (n / 1e3).toFixed(1) + 'K';
  return '$' + n.toFixed(0);
};

export const fmtInt = (n: number) => n.toLocaleString('en-US');

export const fmtPct = (n: number) => (n * 100).toFixed(1) + '%';

export const fmtDate = (iso: string) => {
  const [y, m, d] = iso.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${Number(d)} ${months[Number(m) - 1]} ${y}`;
};

export type Tone = 'good' | 'info' | 'warn' | 'bad';

export const STATUS_TONE: Record<string, Tone> = {
  Delivered: 'good',
  Shipped: 'info',
  Pending: 'warn',
  Returned: 'warn',
  Cancelled: 'bad',
};
