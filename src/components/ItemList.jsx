import { useInventory } from '../context/InventoryContext';
import ItemCard from './ItemCard';
import CategoryFilter from './CategoryFilter';
import LowStockAlert from './LowStockAlert';
import './ItemList.css';

function ItemList() {
  const { filteredItems, userRole, lowStockItems } = useInventory();

  return (
    <div className="item-list-container">
      <LowStockAlert items={lowStockItems} />
      <CategoryFilter />
      <div className="items-grid">
        {filteredItems.length === 0 ? (
          <div className="empty-state">
            <p>📭 No items found</p>
            <p className="empty-state-subtitle">Add your first item to get started!</p>
          </div>
        ) : (
          filteredItems.map(item => (
            <ItemCard key={item.id} item={item} canEdit={userRole === 'admin'} />
          ))
        )}
      </div>
    </div>
  );
}

export default ItemList;

