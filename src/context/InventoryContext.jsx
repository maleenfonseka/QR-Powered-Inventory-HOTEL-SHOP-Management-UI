import { createContext, useContext, useReducer, useCallback, useMemo } from 'react';

const InventoryContext = createContext();

// Action types
const ACTIONS = {
  SET_ITEMS: 'SET_ITEMS',
  ADD_ITEM: 'ADD_ITEM',
  UPDATE_ITEM: 'UPDATE_ITEM',
  DELETE_ITEM: 'DELETE_ITEM',
  SET_USER_ROLE: 'SET_USER_ROLE',
  SET_SELECTED_CATEGORY: 'SET_SELECTED_CATEGORY',
  ADD_SALE: 'ADD_SALE',
  LOAD_FROM_STORAGE: 'LOAD_FROM_STORAGE',
};

// Initial state
const initialState = {
  items: [],
  userRole: 'staff', // 'admin' or 'staff'
  selectedCategory: 'all',
  sales: [],
  lowStockThreshold: 10,
};

// Reducer function
function inventoryReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_ITEMS:
      return { ...state, items: action.payload };
    
    case ACTIONS.ADD_ITEM:
      return { ...state, items: [...state.items, action.payload] };
    
    case ACTIONS.UPDATE_ITEM:
      return {
        ...state,
        items: state.items.map(item =>
          item.id === action.payload.id ? action.payload : item
        ),
      };
    
    case ACTIONS.DELETE_ITEM:
      return {
        ...state,
        items: state.items.filter(item => item.id !== action.payload),
      };
    
    case ACTIONS.SET_USER_ROLE:
      return { ...state, userRole: action.payload };
    
    case ACTIONS.SET_SELECTED_CATEGORY:
      return { ...state, selectedCategory: action.payload };
    
    case ACTIONS.ADD_SALE:
      return {
        ...state,
        sales: [...state.sales, action.payload],
        items: state.items.map(item => {
          const saleItem = action.payload.items.find(si => si.id === item.id);
          if (saleItem) {
            return { ...item, stock: Math.max(0, item.stock - saleItem.quantity) };
          }
          return item;
        }),
      };
    
    case ACTIONS.LOAD_FROM_STORAGE:
      return {
        ...state,
        items: action.payload.items || [],
        sales: action.payload.sales || [],
      };
    
    default:
      return state;
  }
}

// Provider component
export function InventoryProvider({ children }) {
  const [state, dispatch] = useReducer(inventoryReducer, initialState);

  // Load data from localStorage on mount
  useMemo(() => {
    const savedData = localStorage.getItem('inventoryData');
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        dispatch({ type: ACTIONS.LOAD_FROM_STORAGE, payload: parsed });
      } catch (error) {
        console.error('Error loading data from storage:', error);
      }
    }
  }, []);

  // Save to localStorage whenever items or sales change
  useMemo(() => {
    const dataToSave = {
      items: state.items,
      sales: state.sales,
    };
    localStorage.setItem('inventoryData', JSON.stringify(dataToSave));
  }, [state.items, state.sales]);

  // Memoized actions
  const addItem = useCallback((item) => {
    const newItem = {
      ...item,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    dispatch({ type: ACTIONS.ADD_ITEM, payload: newItem });
    return newItem;
  }, []);

  const updateItem = useCallback((item) => {
    dispatch({ type: ACTIONS.UPDATE_ITEM, payload: item });
  }, []);

  const deleteItem = useCallback((id) => {
    dispatch({ type: ACTIONS.DELETE_ITEM, payload: id });
  }, []);

  const setUserRole = useCallback((role) => {
    dispatch({ type: ACTIONS.SET_USER_ROLE, payload: role });
  }, []);

  const setSelectedCategory = useCallback((category) => {
    dispatch({ type: ACTIONS.SET_SELECTED_CATEGORY, payload: category });
  }, []);

  const addSale = useCallback((sale) => {
    const newSale = {
      ...sale,
      id: Date.now().toString(),
      date: new Date().toISOString(),
    };
    dispatch({ type: ACTIONS.ADD_SALE, payload: newSale });
    return newSale;
  }, []);

  // Computed values
  const categories = useMemo(() => {
    const cats = new Set(state.items.map(item => item.category));
    return ['all', ...Array.from(cats)];
  }, [state.items]);

  const filteredItems = useMemo(() => {
    if (state.selectedCategory === 'all') {
      return state.items;
    }
    return state.items.filter(item => item.category === state.selectedCategory);
  }, [state.items, state.selectedCategory]);

  const lowStockItems = useMemo(() => {
    return state.items.filter(item => item.stock <= state.lowStockThreshold);
  }, [state.items, state.lowStockThreshold]);

  const value = useMemo(() => ({
    ...state,
    categories,
    filteredItems,
    lowStockItems,
    addItem,
    updateItem,
    deleteItem,
    setUserRole,
    setSelectedCategory,
    addSale,
  }), [
    state,
    categories,
    filteredItems,
    lowStockItems,
    addItem,
    updateItem,
    deleteItem,
    setUserRole,
    setSelectedCategory,
    addSale,
  ]);

  return (
    <InventoryContext.Provider value={value}>
      {children}
    </InventoryContext.Provider>
  );
}

// Custom hook
export function useInventory() {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within InventoryProvider');
  }
  return context;
}

