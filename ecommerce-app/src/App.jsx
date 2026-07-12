import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import RequireAuth from './components/RequireAuth'
import ProductsPage from './pages/ProductsPage'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import OrdersPage from './pages/OrdersPage'
import ReceiptPage from './pages/ReceiptPage'
import SignInPage from './pages/SignInPage'
import SignUpPage from './pages/SignUpPage'
import { getProducts, placeOrder } from './lib/api'
import { getCart, addToCart, updateCartQuantity, removeFromCart, clearCart } from './lib/storage'
import { SessionProvider } from './lib/session-context'
import './App.css'

function App() {
  const [products, setProducts] = useState([])
  const [productsStatus, setProductsStatus] = useState('loading')
  const [cart, setCart] = useState(() => getCart())
  const [toast, setToast] = useState('')

  useEffect(() => {
    getProducts()
      .then((data) => {
        setProducts(data)
        setProductsStatus('ready')
      })
      .catch(() => setProductsStatus('error'))
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 2500)
    return () => clearTimeout(timer)
  }, [toast])

  function handleAddToCart(productId) {
    const product = products.find((p) => p.id === productId)
    if (!product || product.stock === 0) return
    setCart(addToCart(productId, 1))
    setToast(`Added "${product.name}" to your cart.`)
  }

  function handleUpdateQuantity(productId, quantity) {
    setCart(updateCartQuantity(productId, quantity))
  }

  function handleRemove(productId) {
    setCart(removeFromCart(productId))
  }

  async function handlePlaceOrder(orderInput) {
    const order = await placeOrder(orderInput)
    clearCart()
    setCart(getCart())
    return order
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <SessionProvider>
      <BrowserRouter>
        <Navbar cartCount={cartCount} />
        <main>
          <Routes>
            <Route
              path="/"
              element={
                <ProductsPage products={products} status={productsStatus} onAddToCart={handleAddToCart} toast={toast} />
              }
            />
            <Route path="/sign-in" element={<SignInPage />} />
            <Route path="/sign-up" element={<SignUpPage />} />
            <Route
              path="/cart"
              element={
                <CartPage cart={cart} products={products} onUpdateQuantity={handleUpdateQuantity} onRemove={handleRemove} />
              }
            />
            <Route
              path="/checkout"
              element={
                <RequireAuth>
                  <CheckoutPage cart={cart} products={products} onPlaceOrder={handlePlaceOrder} />
                </RequireAuth>
              }
            />
            <Route
              path="/orders"
              element={
                <RequireAuth>
                  <OrdersPage />
                </RequireAuth>
              }
            />
            <Route
              path="/orders/:id/receipt"
              element={
                <RequireAuth>
                  <ReceiptPage />
                </RequireAuth>
              }
            />
          </Routes>
        </main>
      </BrowserRouter>
    </SessionProvider>
  )
}

export default App
