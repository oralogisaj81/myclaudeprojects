const TAX_RATE = 0.08
const SHIPPING_FLAT = 5.99
const FREE_SHIPPING_THRESHOLD = 75

export { FREE_SHIPPING_THRESHOLD }

export function calculateTotals(cart, products) {
  const lines = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId)
      if (!product) return null
      return { product, quantity: item.quantity, lineTotal: product.price * item.quantity }
    })
    .filter(Boolean)

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0)
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT
  const tax = subtotal * TAX_RATE
  const total = subtotal + shipping + tax

  return { lines, subtotal, shipping, tax, total }
}
