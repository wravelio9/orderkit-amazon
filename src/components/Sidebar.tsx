import type { PageId } from '../App';

const NAV: { id: PageId; label: string; icon: string; table?: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '▦' },
  { id: 'orders', label: 'Order', icon: '⇄', table: 'MsOrder' },
  { id: 'customers', label: 'Customer', icon: '◉', table: 'MsCustomer' },
  { id: 'products', label: 'Produk', icon: '▣', table: 'MsProduct' },
  { id: 'cities', label: 'Kota', icon: '⌖', table: 'MsCity' },
  { id: 'schema', label: 'Skema 3NF', icon: '⧉' },
];

interface Props {
  page: PageId;
  onNavigate: (id: PageId) => void;
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ page, onNavigate, open, onClose }: Props) {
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
