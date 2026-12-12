const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: '▦' },
  { id: 'orders', label: 'Order', icon: '⇄', table: 'MsOrder' },
  { id: 'customers', label: 'Customer', icon: '◉', table: 'MsCustomer' },
  { id: 'products', label: 'Produk', icon: '▣', table: 'MsProduct' },
  { id: 'cities', label: 'Kota', icon: '⌖', table: 'MsCity' },
  { id: 'schema', label: 'Skema 3NF', icon: '⧉' },
];

export default function Sidebar({ page, onNavigate, open, onClose }) {
  return (
    <aside className={`sidebar ${open ? 'is-open' : ''}`}>
      <div className="brand">
        <div className="logo">OK</div>
        <div>
          <strong>OrderKit</strong>
          <span>Amazon sales · 3NF</span>
        </div>
      </div>

      <p className="nav-label">WORKSPACE</p>
      <nav>
        {NAV.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-item ${page === item.id ? 'active' : ''}`}
            onClick={() => {
              onNavigate(item.id);
              onClose();
            }}
          >
            <span className="nav-icon" aria-hidden="true">{item.icon}</span>
            <span>{item.label}</span>
            {item.table && <code className="nav-table">{item.table}</code>}
          </button>
        ))}
      </nav>

      <div className="side-bottom">
        <div className="avatar">DB</div>
        <div>
          <strong>Database Demo</strong>
          <span>Read-only · CSV</span>
        </div>
      </div>
    </aside>
  );
}
