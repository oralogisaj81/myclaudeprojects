import { Link } from 'react-router-dom'
import { calculateTotals, FREE_SHIPPING_THRESHOLD } from '../lib/cart'

export default function CartPage({ cart, products, onUpdateQuantity, onRemove }) {
  const { lines, subtotal, shipping, tax, total } = calculateTotals(cart, products)

  return (
    <div className="page">
      <div className="page-header">
        <h1>Your Cart</h1>
        <p className="subtitle">Review your items before checking out.</p>
      </div>

      {lines.length === 0 ? (
        <div className="empty-state">
          <p>Your cart is empty.</p>
          <Link to="/" className="btn btn-primary">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {lines.map(({ product, quantity, lineTotal }) => (
              <div key={product.id} className="cart-item">
                <div className="product-image small" style={{ backgroundColor: product.color }}>
                  <span>{product.emoji}</span>
                </div>
                <div className="cart-item-info">
                  <h3>{product.name}</h3>
                  <p className="meta">${product.price.toFixed(2)} each</p>
                </div>
                <div className="quantity-control">
                  <button type="button" onClick={() => onUpdateQuantity(product.id, quantity - 1)}>
                    −
                  </button>
                  <span>{quantity}</span>
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                    disabled={quantity >= product.stock}
                  >
                    +
                  </button>
                </div>
                <span className="line-total">${lineTotal.toFixed(2)}</span>
                <button type="button" className="btn-remove" onClick={() => onRemove(product.id)}>
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h3>Order Summary</h3>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
            </div>
            <div className="summary-row">
              <span>Tax</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="summary-row total">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
            {shipping > 0 && (
              <p className="free-shipping-hint">
                Add ${(FREE_SHIPPING_THRESHOLD - subtotal).toFixed(2)} more for free shipping.
              </p>
            )}
            <Link to="/checkout" className="btn btn-primary btn-block">
              Proceed to Checkout
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
