import { useInventory } from '../context/InventoryContext';
import './CategoryFilter.css';

function CategoryFilter() {
  const { categories, selectedCategory, setSelectedCategory } = useInventory();

  return (
    <div className="category-filter">
      <label htmlFor="category-select" className="filter-label">
        Filter by Category:
      </label>
      <select
        id="category-select"
        className="category-select"
        value={selectedCategory}
        onChange={(e) => setSelectedCategory(e.target.value)}
      >
        {categories.map(category => (
          <option key={category} value={category}>
            {category === 'all' ? 'All Categories' : category}
          </option>
        ))}
      </select>
    </div>
  );
}

export default CategoryFilter;

