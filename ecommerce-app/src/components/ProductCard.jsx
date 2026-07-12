export default function ProductCard({ product, onAddToCart }) {
  const outOfStock = product.stock === 0

  return (
    <div className={`product-card ${outOfStock ? 'out-of-stock' : ''}`}>
      <div className="product-image" style={{ backgroundColor: product.color }}>
        <span>{product.emoji}</span>
        {outOfStock && <span className="out-of-stock-badge">Out of Stock</span>}
      </div>
      <div className="product-info">
        <p className="category">{product.category}</p>
        <h3>{product.name}</h3>
        <p className="description">{product.description}</p>
        <p className="meta">⭐ {product.rating} &middot; {outOfStock ? 'Out of stock' : `${product.stock} in stock`}</p>
      </div>
      <div className="product-footer">
        <span className="price">${product.price.toFixed(2)}</span>
        <button
          type="button"
          className="btn btn-primary"
          disabled={outOfStock}
          onClick={() => onAddToCart(product.id)}
        >
          {outOfStock ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  )
}
