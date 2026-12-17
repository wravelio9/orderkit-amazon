import { useCallback, useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Orders from './pages/Orders';
import { Customers, Products, Cities } from './pages/Masters';
import Schema from './pages/Schema';
import { loadData, type Data } from './lib/data';

export type PageId = 'dashboard' | 'orders' | 'customers' | 'products' | 'cities' | 'schema';
export interface PageProps { data: Data; onNavigate: (id: PageId) => void }

const PAGES: Record<PageId, (p: PageProps) => React.JSX.Element> = {
  dashboard: Dashboard,
  orders: Orders,
  customers: Customers,
  products: Products,
  cities: Cities,
  schema: Schema,
};

// Navigasi sederhana lewat hash (#orders, #schema, …) tanpa library router.
const pageFromHash = (): PageId => {
  const h = window.location.hash.replace('#', '');
  return h in PAGES ? (h as PageId) : 'dashboard';
};

export default function App() {
  const [page, setPage] = useState(pageFromHash);
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    loadData()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => refresh(), [refresh]);

  useEffect(() => {
    const onHash = () => setPage(pageFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = (id: PageId) => {
    window.location.hash = id;
    setPage(id);
    window.scrollTo(0, 0);
  };

  // Pilihan tema disimpan; dibaca lagi oleh script di index.html sebelum render.
  const toggleTheme = () => {
    const style = document.documentElement.style;
    const current = style.colorScheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = current === 'dark' ? 'light' : 'dark';
    const apply = () => { style.colorScheme = next; };
    if ('startViewTransition' in document) document.startViewTransition(apply);
    else apply();
    localStorage.setItem('theme', next);
  };

  const Page = PAGES[page];

  return (
    <div className="app">
      <Sidebar page={page} onNavigate={navigate} open={menuOpen} onClose={() => setMenuOpen(false)} />
      {menuOpen && <div className="scrim" onClick={() => setMenuOpen(false)} />}

      <main className="main">
        <header className="topbar">
          <button type="button" className="menu-btn" onClick={() => setMenuOpen(true)} aria-label="Buka menu">
            ☰
          </button>
          <div className="topbar-title">
            <span className="muted">Amazon Sales</span>
            <span className="sep">/</span>
            <strong>{labelOf(page)}</strong>
          </div>
          <span className="demo-pill">SAMPEL 200 BARIS · DATA SINTETIS</span>
          <button type="button" className="btn-ghost" onClick={toggleTheme} aria-label="Ganti tema terang/gelap" title="Ganti tema">
            ◐
          </button>
          <button type="button" className="btn-ghost" onClick={refresh} disabled={loading}>
            ↻ Muat ulang
          </button>
        </header>

        <div className={`content ${loading && data ? 'is-refreshing' : ''}`}>
          {error && (
            <div className="panel error">
              <h3>Data gagal dimuat</h3>
              <p>{error}</p>
              <p className="muted">
                Jalankan lewat <code>npm run dev</code> (bukan membuka index.html langsung), karena
                CSV dimuat dengan fetch.
              </p>
            </div>
          )}
          {!data && !error && <div className="panel muted">Memuat 4 tabel 3NF…</div>}
          {data && (
            <div key={page} className="page">
              <Page data={data} onNavigate={navigate} />
            </div>
          )}

          <footer className="footer">
            Data: sampel 200 baris dari dataset Amazon sintetis, dinormalisasi ke 3NF. Semua angka
            dihitung dari file CSV di <code>public/data/</code>.
          </footer>
        </div>
      </main>
    </div>
  );
}

function labelOf(page: PageId) {
  return {
    dashboard: 'Dashboard',
    orders: 'Order',
    customers: 'Customer',
    products: 'Produk',
    cities: 'Kota',
    schema: 'Skema 3NF',
  }[page];
}
