import { useInventory } from '../context/InventoryContext';
import './LowStockAlert.css';

function LowStockAlert({ items }) {
  const { lowStockThreshold } = useInventory();

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="low-stock-alert">
      <div className="alert-icon">⚠️</div>
      <div className="alert-content">
        <h3 className="alert-title">Low Stock Alert</h3>
        <p className="alert-message">
          {items.length} item{items.length > 1 ? 's' : ''} {items.length > 1 ? 'are' : 'is'} below the threshold ({lowStockThreshold} units)
        </p>
        <ul className="alert-items">
          {items.slice(0, 5).map(item => (
            <li key={item.id}>
              {item.name} - {item.stock} units
            </li>
          ))}
          {items.length > 5 && (
            <li className="more-items">...and {items.length - 5} more</li>
          )}
        </ul>
      </div>
    </div>
  );
}

export default LowStockAlert;

