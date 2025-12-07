import { useState } from 'react';
import { InventoryProvider } from './context/InventoryContext';
import Header from './components/Header';
import Navigation from './components/Navigation';
import ItemList from './components/ItemList';
import ItemForm from './components/ItemForm';
import QRScanner from './components/QRScanner';
import SalesSummary from './components/SalesSummary';
import ExportTools from './components/ExportTools';
import './App.css';

function App() {
  const [currentView, setCurrentView] = useState('inventory');
  const [showAddForm, setShowAddForm] = useState(false);

  const renderView = () => {
    switch (currentView) {
      case 'inventory':
        return (
          <>
            {showAddForm ? (
              <div className="add-item-container">
                <div className="form-header">
                  <h2>Add New Item</h2>
                  <button
                    className="btn-close"
                    onClick={() => setShowAddForm(false)}
                  >
                    ✕
                  </button>
                </div>
                <ItemForm 
                  onSave={() => setShowAddForm(false)} 
                  onCancel={() => setShowAddForm(false)}
                />
              </div>
            ) : (
              <>
                <div className="view-header">
                  <h2>Inventory</h2>
                  <button
                    className="btn btn-add"
                    onClick={() => setShowAddForm(true)}
                  >
                    ➕ Add Item
                  </button>
                </div>
                <ItemList />
              </>
            )}
          </>
        );
      case 'scanner':
        return <QRScanner />;
      case 'sales':
        return <SalesSummary />;
      case 'export':
        return <ExportTools />;
      default:
        return <ItemList />;
    }
  };

  return (
    <InventoryProvider>
      <div className="app">
        <Header />
        <Navigation currentView={currentView} onViewChange={setCurrentView} />
        <main className="main-content">
          {renderView()}
        </main>
      </div>
    </InventoryProvider>
  );
}

export default App;
