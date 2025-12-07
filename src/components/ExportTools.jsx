import { useInventory } from '../context/InventoryContext';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import './ExportTools.css';

function ExportTools() {
  const { items, sales } = useInventory();

  const exportToCSV = () => {
    const headers = ['Name', 'Category', 'Description', 'Price', 'Stock'];
    const rows = items.map(item => [
      item.name,
      item.category,
      item.description || '',
      item.price,
      item.stock,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `inventory_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(18);
    doc.text('Inventory Report', 14, 22);
    doc.setFontSize(12);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);

    // Table data
    const tableData = items.map(item => [
      item.name,
      item.category,
      `$${parseFloat(item.price).toFixed(2)}`,
      item.stock,
      item.stock <= 10 ? 'Low' : 'OK'
    ]);

    doc.autoTable({
      head: [['Name', 'Category', 'Price', 'Stock', 'Status']],
      body: tableData,
      startY: 35,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [102, 126, 234] },
      alternateRowStyles: { fillColor: [245, 245, 245] },
    });

    // Summary
    const totalItems = items.length;
    const totalValue = items.reduce((sum, item) => sum + (item.price * item.stock), 0);
    const lowStockCount = items.filter(item => item.stock <= 10).length;

    let finalY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(12);
    doc.text('Summary', 14, finalY);
    finalY += 8;
    doc.setFontSize(10);
    doc.text(`Total Items: ${totalItems}`, 14, finalY);
    finalY += 6;
    doc.text(`Total Inventory Value: $${totalValue.toFixed(2)}`, 14, finalY);
    finalY += 6;
    doc.text(`Low Stock Items: ${lowStockCount}`, 14, finalY);

    doc.save(`inventory_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const exportSalesToCSV = () => {
    if (sales.length === 0) {
      alert('No sales data to export');
      return;
    }

    const headers = ['Date', 'Items', 'Total'];
    const rows = sales.map(sale => [
      new Date(sale.date).toLocaleString(),
      sale.items.map(item => `${item.quantity}x Item ${item.id}`).join('; '),
      sale.total,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `sales_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="export-tools-container">
      <div className="export-header">
        <h2>Export Data</h2>
        <p className="export-description">
          Export your inventory and sales data in various formats
        </p>
      </div>

      <div className="export-section">
        <h3>📦 Inventory Export</h3>
        <div className="export-buttons">
          <button className="btn btn-export btn-csv" onClick={exportToCSV}>
            📄 Export to CSV
          </button>
          <button className="btn btn-export btn-pdf" onClick={exportToPDF}>
            📑 Export to PDF
          </button>
        </div>
        <p className="export-info">
          Export all inventory items with their details, prices, and stock levels.
        </p>
      </div>

      <div className="export-section">
        <h3>💰 Sales Export</h3>
        <div className="export-buttons">
          <button className="btn btn-export btn-csv" onClick={exportSalesToCSV}>
            📄 Export Sales to CSV
          </button>
        </div>
        <p className="export-info">
          Export sales history with dates, items sold, and totals.
        </p>
      </div>

      <div className="export-stats">
        <div className="stat-item">
          <span className="stat-label">Total Items:</span>
          <span className="stat-value">{items.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Total Sales:</span>
          <span className="stat-value">{sales.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Inventory Value:</span>
          <span className="stat-value">
            ${items.reduce((sum, item) => sum + (item.price * item.stock), 0).toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default ExportTools;

