import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { calculateTotals } from '../lib/cart'
import { useSession } from '../lib/auth-client'

export default function CheckoutPage({ cart, products, onPlaceOrder }) {
  const navigate = useNavigate()
  const { data: session } = useSession()
  const { lines, subtotal, shipping, tax, total } = calculateTotals(cart, products)

  const [form, setForm] = useState({
    fullName: session?.user.name || '',
    address: '',
    city: '',
    zip: '',
    cardNumber: '',
    expiry: '',
    cvc: '',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (lines.length === 0) {
    return (
      <div className="page">
        <div className="empty-state">
          <p>Your cart is empty.</p>
          <Link to="/" className="btn btn-primary">
            Continue Shopping
          </Link>
        </div>
      </div>
    )
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!form.fullName.trim() || !form.address.trim() || !form.city.trim() || !form.zip.trim()) {
      setError('Please fill in your shipping address.')
      return
    }
    if (!/^\d{13,19}$/.test(form.cardNumber.replace(/\s/g, ''))) {
      setError('Please enter a valid card number (this is a mock checkout, no real payment is processed).')
      return
    }
    if (!form.expiry.trim() || !form.cvc.trim()) {
      setError('Please fill in the card expiry and CVC.')
      return
    }

    setSubmitting(true)
    try {
      const order = await onPlaceOrder({
        items: lines.map(({ product, quantity }) => ({ productId: product.id, quantity })),
        shippingAddress: {
          fullName: form.fullName.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          zip: form.zip.trim(),
        },
      })
      navigate('/orders', { state: { justPlacedOrderId: order.id } })
    } catch (err) {
      setError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <div className="page">
      <Link to="/cart" className="back-link">
        &larr; Back to cart
      </Link>

      <div className="page-header">
        <h1>Checkout</h1>
        <p className="subtitle">This is a mock checkout — no real payment is processed.</p>
      </div>

      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <h3>Shipping Address</h3>
          <div className="form-fields">
            <label>
              Full Name
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Jane Doe"
              />
            </label>
            <label>
              Address
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="123 Main St"
              />
            </label>
            <div className="form-row">
              <label>
                City
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Springfield"
                />
              </label>
              <label>
                ZIP Code
                <input
                  type="text"
                  value={form.zip}
                  onChange={(e) => setForm({ ...form, zip: e.target.value })}
                  placeholder="12345"
                />
              </label>
            </div>
          </div>

          <h3>Payment Details</h3>
          <div className="form-fields">
            <label>
              Card Number
              <input
                type="text"
                value={form.cardNumber}
                onChange={(e) => setForm({ ...form, cardNumber: e.target.value })}
                placeholder="4242 4242 4242 4242"
              />
            </label>
            <div className="form-row">
              <label>
                Expiry
                <input
                  type="text"
                  value={form.expiry}
                  onChange={(e) => setForm({ ...form, expiry: e.target.value })}
                  placeholder="MM/YY"
                />
              </label>
              <label>
                CVC
                <input
                  type="text"
                  value={form.cvc}
                  onChange={(e) => setForm({ ...form, cvc: e.target.value })}
                  placeholder="123"
                />
              </label>
            </div>
          </div>

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Placing Order...' : `Place Order — $${total.toFixed(2)}`}
          </button>
        </form>

        <div className="cart-summary">
          <h3>Order Summary</h3>
          {lines.map(({ product, quantity, lineTotal }) => (
            <div key={product.id} className="summary-row">
              <span>
                {product.name} × {quantity}
              </span>
              <span>${lineTotal.toFixed(2)}</span>
            </div>
          ))}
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
        </div>
      </div>
    </div>
  )
}
