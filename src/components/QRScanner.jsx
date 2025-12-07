import { useState, useEffect, useRef, useCallback } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { useInventory } from '../context/InventoryContext';
import './QRScanner.css';

function QRScanner() {
  const { items, updateItem, addItem } = useInventory();
  const [scanning, setScanning] = useState(false);
  const [scannedCode, setScannedCode] = useState(null);
  const [error, setError] = useState(null);
  const scannerRef = useRef(null);
  const html5QrCodeRef = useRef(null);

  const stopScanning = useCallback(() => {
    if (html5QrCodeRef.current) {
      html5QrCodeRef.current.stop().then(() => {
        html5QrCodeRef.current.clear();
        html5QrCodeRef.current = null;
        setScanning(false);
        setError(null);
      }).catch(err => {
        console.error('Error stopping scanner:', err);
        setScanning(false);
      });
    }
  }, []);

  const startScanning = useCallback(async () => {
    try {
      setError(null);
      const html5QrCode = new Html5Qrcode('qr-reader');
      html5QrCodeRef.current = html5QrCode;

      await html5QrCode.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          setScannedCode(decodedText);
          stopScanning();
          handleScannedCode(decodedText);
        },
        (errorMessage) => {
          // Ignore scanning errors, they're normal
        }
      );
      setScanning(true);
    } catch (err) {
      console.error('Error starting scanner:', err);
      setError('Failed to start camera. Please check permissions.');
      setScanning(false);
    }
  }, [stopScanning]);

  const handleScannedCode = (code) => {
    // Try to find item by ID or name
    const foundItem = items.find(item => 
      item.id === code || 
      item.name.toLowerCase() === code.toLowerCase()
    );

    if (foundItem) {
      // Update stock (increment by 1)
      updateItem({
        ...foundItem,
        stock: foundItem.stock + 1,
      });
      alert(`Item "${foundItem.name}" stock updated!`);
    } else {
      // Prompt to create new item
      const createNew = window.confirm(
        `Item with code "${code}" not found. Would you like to create a new item?`
      );
      if (createNew) {
        const name = prompt('Enter item name:');
        if (name) {
          const category = prompt('Enter category:') || 'Uncategorized';
          const price = parseFloat(prompt('Enter price:') || '0');
          const stock = parseInt(prompt('Enter stock quantity:') || '1', 10);
          
          addItem({
            name,
            category,
            price,
            stock,
            description: `QR Code: ${code}`,
          });
          alert('New item created!');
        }
      }
    }
    setScannedCode(null);
  };

  useEffect(() => {
    return () => {
      if (html5QrCodeRef.current) {
        html5QrCodeRef.current.stop().catch(() => {});
      }
    };
  }, []);

  return (
    <div className="qr-scanner-container">
      <div className="scanner-header">
        <h2>QR Code Scanner</h2>
        <p className="scanner-description">
          Scan QR codes to quickly update inventory or add new items
        </p>
      </div>

      <div className="scanner-controls">
        {!scanning ? (
          <button className="btn btn-start-scan" onClick={startScanning}>
            📷 Start Scanning
          </button>
        ) : (
          <button className="btn btn-stop-scan" onClick={stopScanning}>
            ⏹️ Stop Scanning
          </button>
        )}
      </div>

      {error && (
        <div className="scanner-error">
          ⚠️ {error}
        </div>
      )}

      <div id="qr-reader" className={`qr-reader ${scanning ? 'active' : ''}`}>
        {!scanning && (
          <div className="scanner-placeholder">
            <div className="placeholder-icon">📷</div>
            <p>Click "Start Scanning" to begin</p>
          </div>
        )}
      </div>

      {scannedCode && (
        <div className="scanned-result">
          <p>Scanned: <strong>{scannedCode}</strong></p>
        </div>
      )}

      <div className="scanner-info">
        <h3>How to use:</h3>
        <ul>
          <li>Click "Start Scanning" to activate your camera</li>
          <li>Point the camera at a QR code</li>
          <li>If the item exists, stock will be incremented by 1</li>
          <li>If the item doesn't exist, you can create a new one</li>
        </ul>
      </div>
    </div>
  );
}

export default QRScanner;

