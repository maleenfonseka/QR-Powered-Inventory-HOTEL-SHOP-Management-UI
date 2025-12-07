import { useMemo } from 'react';
import { useInventory } from '../context/InventoryContext';
import './SalesSummary.css';

function SalesSummary() {
  const { sales, items, userRole, addSale } = useInventory();

  const summary = useMemo(() => {
    const totalSales = sales.length;
    const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);
    const totalItemsSold = sales.reduce((sum, sale) => {
      return sum + sale.items.reduce((itemSum, item) => itemSum + item.quantity, 0);
    }, 0);

    const salesByCategory = {};
    sales.forEach(sale => {
      sale.items.forEach(item => {
        const itemData = items.find(i => i.id === item.id);
        if (itemData) {
          salesByCategory[itemData.category] = (salesByCategory[itemData.category] || 0) + item.quantity;
        }
      });
    });

    const topSellingItems = {};
    sales.forEach(sale => {
      sale.items.forEach(item => {
        topSellingItems[item.id] = (topSellingItems[item.id] || 0) + item.quantity;
      });
    });

    const topItems = Object.entries(topSellingItems)
      .map(([id, quantity]) => {
        const item = items.find(i => i.id === id);
        return { item, quantity };
      })
      .filter(entry => entry.item)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    return {
      totalSales,
      totalRevenue,
      totalItemsSold,
      salesByCategory,
      topItems,
    };
  }, [sales, items]);

  const handleAddSale = () => {
    const itemId = prompt('Enter item ID or name:');
    if (!itemId) return;

    const item = items.find(i => i.id === itemId || i.name.toLowerCase() === itemId.toLowerCase());
    if (!item) {
      alert('Item not found!');
      return;
    }

    const quantity = parseInt(prompt(`Enter quantity for "${item.name}" (available: ${item.stock}):`) || '1', 10);
    if (quantity <= 0 || quantity > item.stock) {
      alert('Invalid quantity!');
      return;
    }

    const sale = {
      items: [{ id: item.id, quantity, price: item.price }],
      total: item.price * quantity,
    };

    addSale(sale);
    alert(`Sale recorded: ${quantity}x ${item.name} = $${sale.total.toFixed(2)}`);
  };

  return (
    <div className="sales-summary-container">
      <div className="sales-header">
        <h2>Sales Summary</h2>
        {userRole === 'admin' && (
          <button className="btn btn-add-sale" onClick={handleAddSale}>
            ➕ Record Sale
          </button>
        )}
      </div>

      <div className="summary-cards">
        <div className="summary-card">
          <div className="card-icon">📊</div>
          <div className="card-content">
            <div className="card-label">Total Sales</div>
            <div className="card-value">{summary.totalSales}</div>
          </div>
        </div>

        <div className="summary-card">
          <div className="card-icon">💰</div>
          <div className="card-content">
            <div className="card-label">Total Revenue</div>
            <div className="card-value">${summary.totalRevenue.toFixed(2)}</div>
          </div>
        </div>

        <div className="summary-card">
          <div className="card-icon">📦</div>
          <div className="card-content">
            <div className="card-label">Items Sold</div>
            <div className="card-value">{summary.totalItemsSold}</div>
          </div>
        </div>
      </div>

      <div className="sales-sections">
        <div className="sales-section">
          <h3>Top Selling Items</h3>
          {summary.topItems.length > 0 ? (
            <div className="top-items-list">
              {summary.topItems.map((entry, index) => (
                <div key={entry.item.id} className="top-item">
                  <span className="item-rank">#{index + 1}</span>
                  <span className="item-name">{entry.item.name}</span>
                  <span className="item-quantity">{entry.quantity} sold</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-data">No sales data yet</p>
          )}
        </div>

        <div className="sales-section">
          <h3>Sales by Category</h3>
          {Object.keys(summary.salesByCategory).length > 0 ? (
            <div className="category-sales">
              {Object.entries(summary.salesByCategory)
                .sort(([, a], [, b]) => b - a)
                .map(([category, quantity]) => (
                  <div key={category} className="category-item">
                    <span className="category-name">{category}</span>
                    <span className="category-quantity">{quantity} items</span>
                  </div>
                ))}
            </div>
          ) : (
            <p className="no-data">No sales data yet</p>
          )}
        </div>
      </div>

      <div className="recent-sales">
        <h3>Recent Sales</h3>
        {sales.length > 0 ? (
          <div className="sales-list">
            {sales.slice(-10).reverse().map(sale => (
              <div key={sale.id} className="sale-item">
                <div className="sale-date">
                  {new Date(sale.date).toLocaleString()}
                </div>
                <div className="sale-details">
                  {sale.items.map((item, idx) => {
                    const itemData = items.find(i => i.id === item.id);
                    return (
                      <span key={idx}>
                        {item.quantity}x {itemData?.name || 'Unknown'}
                      </span>
                    );
                  }).join(', ')}
                </div>
                <div className="sale-total">${sale.total.toFixed(2)}</div>
              </div>
            ))}
          </div>
        ) : (
          <p className="no-data">No sales recorded yet</p>
        )}
      </div>
    </div>
  );
}

export default SalesSummary;

