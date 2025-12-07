import { useInventory } from '../context/InventoryContext';
import './Header.css';

function Header() {
  const { userRole, setUserRole, lowStockItems } = useInventory();

  const handleRoleChange = (e) => {
    setUserRole(e.target.value);
  };

  return (
    <header className="header">
      <div className="header-content">
        <h1 className="header-title">📦 Inventory Management</h1>
        <div className="header-controls">
          {lowStockItems.length > 0 && (
            <div className="low-stock-badge" title={`${lowStockItems.length} items low in stock`}>
              ⚠️ {lowStockItems.length}
            </div>
          )}
          <select
            className="role-selector"
            value={userRole}
            onChange={handleRoleChange}
            aria-label="Select user role"
          >
            <option value="staff">Staff</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>
    </header>
  );
}

export default Header;

