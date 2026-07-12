const BASE = '/api'

async function request(path, options) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || `Request failed with status ${res.status}`)
  }
  const text = await res.text()
  return text ? JSON.parse(text) : null
}

export function getProducts() {
  return request('/products')
}

export function getMyOrders() {
  return request('/orders')
}

export function getOrder(id) {
  return request(`/orders/${id}`)
}

export function placeOrder({ items, shippingAddress }) {
  return request('/orders', {
    method: 'POST',
    body: JSON.stringify({
      items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      shippingAddress,
    }),
  })
}

export function cancelOrder(id) {
  return request(`/orders/${id}/cancel`, { method: 'PATCH' })
}
