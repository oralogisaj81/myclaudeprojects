const CART_KEY = 'shopease-cart'

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

// Cart: [{ productId, quantity }]
export function getCart() {
  return readJSON(CART_KEY, [])
}

export function addToCart(productId, quantity = 1) {
  const cart = getCart()
  const existing = cart.find((item) => item.productId === productId)
  if (existing) {
    existing.quantity += quantity
  } else {
    cart.push({ productId, quantity })
  }
  writeJSON(CART_KEY, cart)
  return cart
}

export function updateCartQuantity(productId, quantity) {
  let cart = getCart()
  if (quantity <= 0) {
    cart = cart.filter((item) => item.productId !== productId)
  } else {
    const existing = cart.find((item) => item.productId === productId)
    if (existing) existing.quantity = quantity
  }
  writeJSON(CART_KEY, cart)
  return cart
}

export function removeFromCart(productId) {
  const cart = getCart().filter((item) => item.productId !== productId)
  writeJSON(CART_KEY, cart)
  return cart
}

export function clearCart() {
  writeJSON(CART_KEY, [])
}
