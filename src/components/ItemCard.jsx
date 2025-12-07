import { useState } from 'react';
import { useInventory } from '../context/InventoryContext';
import ItemForm from './ItemForm';
import './ItemCard.css';

function ItemCard({ item, canEdit }) {
  const [isEditing, setIsEditing] = useState(false);
  const { deleteItem, updateItem, userRole } = useInventory();

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete "${item.name}"?`)) {
      deleteItem(item.id);
    }
  };

  const handleStockUpdate = (newStock) => {
    updateItem({ ...item, stock: Math.max(0, newStock) });
  };

  const getStockStatus = () => {
    if (item.stock === 0) return 'out-of-stock';
    if (item.stock <= 10) return 'low-stock';
    return 'in-stock';
  };

  if (isEditing) {
    return (
      <div className="item-card editing">
        <ItemForm
          item={item}
          onSave={(updatedItem) => {
            updateItem(updatedItem);
            setIsEditing(false);
          }}
          onCancel={() => setIsEditing(false)}
        />
      </div>
    );
  }

  return (
    <div className={`item-card ${getStockStatus()}`}>
      <div className="item-header">
        <h3 className="item-name">{item.name}</h3>
        <span className="item-category">{item.category}</span>
      </div>
      
      <div className="item-details">
        <p className="item-description">{item.description || 'No description'}</p>
        <div className="item-price">${parseFloat(item.price).toFixed(2)}</div>
      </div>

      <div className="item-stock">
        <span className="stock-label">Stock:</span>
        <div className="stock-controls">
          {userRole === 'admin' ? (
            <>
              <button
                className="stock-btn minus"
                onClick={() => handleStockUpdate(item.stock - 1)}
                disabled={item.stock === 0}
              >
                −
              </button>
              <span className="stock-value">{item.stock}</span>
              <button
                className="stock-btn plus"
                onClick={() => handleStockUpdate(item.stock + 1)}
              >
                +
              </button>
            </>
          ) : (
            <span className="stock-value">{item.stock}</span>
          )}
        </div>
      </div>

      {canEdit && (
        <div className="item-actions">
          <button
            className="btn btn-edit"
            onClick={() => setIsEditing(true)}
          >
            ✏️ Edit
          </button>
          <button
            className="btn btn-delete"
            onClick={handleDelete}
          >
            🗑️ Delete
          </button>
        </div>
      )}
    </div>
  );
}

export default ItemCard;

