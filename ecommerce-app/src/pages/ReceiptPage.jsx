import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getOrder } from '../lib/api'

function formatDateTime(iso) {
  return new Date(iso).toLocaleString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export default function ReceiptPage() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    getOrder(id)
      .then((data) => {
        setOrder(data)
        setStatus('ready')
      })
      .catch(() => setStatus('error'))
  }, [id])

  if (status === 'loading') {
    return (
      <div className="page">
        <div className="empty-state">Loading receipt...</div>
      </div>
    )
  }

  if (status === 'error' || !order) {
    return (
      <div className="page">
        <div className="empty-state">
          <p>Couldn't find that receipt.</p>
          <Link to="/orders" className="btn btn-primary">
            Back to Orders
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="no-print receipt-toolbar">
        <Link to="/orders" className="back-link">
          &larr; Back to orders
        </Link>
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>
          Print / Save as PDF
        </button>
      </div>

      <div className="receipt">
        <div className="receipt-header">
          <span className="receipt-brand">ShopEase</span>
          <h1>Receipt</h1>
        </div>

        <div className="receipt-meta">
          <div>
            <span className="receipt-label">Order</span>
            <span>#{order.id.slice(4, 12)}</span>
          </div>
          <div>
            <span className="receipt-label">Date</span>
            <span>{formatDateTime(order.createdAt)}</span>
          </div>
          <div>
            <span className="receipt-label">Status</span>
            <span className={`status-badge ${order.status}`}>
              {order.status === 'cancelled' ? 'Cancelled' : 'Placed'}
            </span>
          </div>
        </div>

        <table className="receipt-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.productId}>
                <td>{item.name}</td>
                <td>{item.quantity}</td>
                <td>${item.price.toFixed(2)}</td>
                <td>${item.lineTotal.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="receipt-totals">
          <div className="summary-row">
            <span>Subtotal</span>
            <span>${order.subtotal.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>{order.shipping === 0 ? 'Free' : `$${order.shipping.toFixed(2)}`}</span>
          </div>
          <div className="summary-row">
            <span>Tax</span>
            <span>${order.tax.toFixed(2)}</span>
          </div>
          <div className="summary-row total">
            <span>Total</span>
            <span>${order.total.toFixed(2)}</span>
          </div>
        </div>

        <div className="receipt-address">
          <span className="receipt-label">Shipped To</span>
          <p>
            {order.shippingAddress.fullName}
            <br />
            {order.shippingAddress.address}
            <br />
            {order.shippingAddress.city}, {order.shippingAddress.zip}
          </p>
        </div>

        <p className="receipt-footer">Thank you for shopping with ShopEase.</p>
      </div>
    </div>
  )
}
