import { useEffect, useState } from 'react'
import { useLocation, Link } from 'react-router-dom'
import { getMyOrders, cancelOrder } from '../lib/api'

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export default function OrdersPage() {
  const location = useLocation()
  const justPlacedOrderId = location.state?.justPlacedOrderId

  const [orders, setOrders] = useState([])
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    load()
  }, [])

  function load() {
    setStatus('loading')
    getMyOrders()
      .then((data) => {
        setOrders(data)
        setStatus('ready')
      })
      .catch(() => setStatus('error'))
  }

  async function handleCancel(id) {
    await cancelOrder(id)
    load()
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>My Orders</h1>
        <p className="subtitle">Track and manage your past orders.</p>
      </div>

      {justPlacedOrderId && (
        <div className="toast success">Order placed successfully! Your order is confirmed below.</div>
      )}

      {status === 'loading' && <div className="empty-state">Loading orders...</div>}
      {status === 'error' && <div className="empty-state">Couldn't load orders. Please try again.</div>}

      {status === 'ready' && orders.length === 0 && (
        <div className="empty-state">
          <p>You haven't placed any orders yet.</p>
          <Link to="/" className="btn btn-primary">
            Start Shopping
          </Link>
        </div>
      )}

      {status === 'ready' && orders.length > 0 && (
        <div className="order-list">
          {orders.map((order) => (
            <div key={order.id} className={`order-card ${order.id === justPlacedOrderId ? 'highlighted' : ''}`}>
              <div className="order-header">
                <div>
                  <h3>Order #{order.id.slice(4, 12)}</h3>
                  <p className="meta">{formatDate(order.createdAt)}</p>
                </div>
                <span className={`status-badge ${order.status}`}>
                  {order.status === 'cancelled' ? 'Cancelled' : 'Placed'}
                </span>
              </div>

              <div className="order-items">
                {order.items.map((item) => (
                  <div key={item.productId} className="order-item-row">
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span>${item.lineTotal.toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="order-footer">
                <p className="ship-to">
                  Shipping to: {order.shippingAddress.address}, {order.shippingAddress.city}{' '}
                  {order.shippingAddress.zip}
                </p>
                <div className="order-total-row">
                  <span className="order-total">Total: ${order.total.toFixed(2)}</span>
                  <div className="order-actions">
                    <Link to={`/orders/${order.id}/receipt`} className="btn btn-secondary">
                      View Receipt
                    </Link>
                    {order.status !== 'cancelled' && (
                      <button type="button" className="btn btn-danger" onClick={() => handleCancel(order.id)}>
                        Cancel Order
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
