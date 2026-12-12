import { useCallback, useEffect, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Orders from './pages/Orders.jsx';
import { Customers, Products, Cities } from './pages/Masters.jsx';
import Schema from './pages/Schema.jsx';
import { loadData } from './lib/data.js';

const PAGES = {
  dashboard: Dashboard,
  orders: Orders,
  customers: Customers,
  products: Products,
  cities: Cities,
  schema: Schema,
};

// Navigasi sederhana lewat hash (#orders, #schema, …) tanpa library router.
const pageFromHash = () => {
  const h = window.location.hash.replace('#', '');
  return PAGES[h] ? h : 'dashboard';
};

export default function App() {
  const [page, setPage] = useState(pageFromHash);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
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

  useEffect(refresh, [refresh]);

  useEffect(() => {
    const onHash = () => setPage(pageFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = (id) => {
    window.location.hash = id;
    setPage(id);
    window.scrollTo(0, 0);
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
          {data && <Page data={data} onNavigate={navigate} />}

          <footer className="footer">
            Data: sampel 200 baris dari dataset Amazon sintetis, dinormalisasi ke 3NF. Semua angka
            dihitung dari file CSV di <code>public/data/</code>.
          </footer>
        </div>
      </main>
    </div>
  );
}

function labelOf(page) {
  return {
    dashboard: 'Dashboard',
    orders: 'Order',
    customers: 'Customer',
    products: 'Produk',
    cities: 'Kota',
    schema: 'Skema 3NF',
  }[page];
}
