import { useState } from 'react';
import { useInventory } from '../context/InventoryContext';
import './Navigation.css';

function Navigation({ currentView, onViewChange }) {
  const { userRole } = useInventory();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const views = [
    { id: 'inventory', label: '📦 Inventory', icon: '📦' },
    { id: 'scanner', label: '📷 Scanner', icon: '📷' },
    { id: 'sales', label: '💰 Sales', icon: '💰' },
  ];

  // Admin-only views
  if (userRole === 'admin') {
    views.push({ id: 'export', label: '📊 Export', icon: '📊' });
  }

  return (
    <nav className="navigation">
      <button
        className="menu-toggle"
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        aria-label="Toggle menu"
      >
        {isMenuOpen ? '✕' : '☰'}
      </button>
      <ul className={`nav-list ${isMenuOpen ? 'open' : ''}`}>
        {views.map(view => (
          <li key={view.id}>
            <button
              className={`nav-item ${currentView === view.id ? 'active' : ''}`}
              onClick={() => {
                onViewChange(view.id);
                setIsMenuOpen(false);
              }}
            >
              <span className="nav-icon">{view.icon}</span>
              <span className="nav-label">{view.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default Navigation;

