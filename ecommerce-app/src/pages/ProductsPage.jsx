import { useMemo, useState } from 'react'
import ProductCard from '../components/ProductCard'

export default function ProductsPage({ products, status, onAddToCart, toast }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')

  const categories = useMemo(() => [...new Set(products.map((p) => p.category))].sort(), [products])

  const filtered = useMemo(() => {
    return products.filter((product) => {
      const matchesQuery =
        product.name.toLowerCase().includes(query.toLowerCase()) ||
        product.category.toLowerCase().includes(query.toLowerCase())
      const matchesCategory = category === 'All' || product.category === category
      return matchesQuery && matchesCategory
    })
  }, [products, query, category])

  return (
    <div className="page">
      <div className="page-header">
        <h1>Shop</h1>
        <p className="subtitle">Browse our catalog and add items to your cart.</p>
      </div>

      {toast && <div className="toast">{toast}</div>}

      <div className="filters">
        <input
          type="text"
          placeholder="Search by name or category..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="search-input"
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="category-select">
          <option value="All">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {status === 'loading' && <div className="empty-state">Loading products...</div>}
      {status === 'error' && <div className="empty-state">Couldn't load products. Please try again.</div>}
      {status === 'ready' && filtered.length === 0 && <div className="empty-state">No products match your search.</div>}

      {status === 'ready' && filtered.length > 0 && (
        <div className="product-grid">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
          ))}
        </div>
      )}
    </div>
  )
}
