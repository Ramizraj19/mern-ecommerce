import { Routes, Route } from 'react-router-dom'
import { useEffect, Suspense, lazy } from 'react'
import { useDispatch } from 'react-redux'
import { Toaster } from 'react-hot-toast'
import { HelmetProvider } from 'react-helmet-async'

// Components
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import LoadingSpinner from './components/common/LoadingSpinner'
import ErrorBoundary from './components/common/ErrorBoundary'

// Lazy load pages for code splitting
const Home = lazy(() => import('./pages/Home'))
const Products = lazy(() => import('./pages/Products'))
const ProductDetail = lazy(() => import('./pages/ProductDetail'))
const CategoryProducts = lazy(() => import('./pages/CategoryProducts'))
const SearchResults = lazy(() => import('./pages/SearchResults'))
const Wishlist = lazy(() => import('./pages/Wishlist'))
const Cart = lazy(() => import('./pages/Cart'))
const Login = lazy(() => import('./pages/auth/Login'))
const Register = lazy(() => import('./pages/auth/Register'))
const Checkout = lazy(() => import('./pages/Checkout'))

// Dashboard Pages (Lazy loaded)
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Orders = lazy(() => import('./pages/Orders'))
const Addresses = lazy(() => import('./pages/Addresses'))
const ProfileSettings = lazy(() => import('./pages/ProfileSettings'))

// Admin Pages (Lazy loaded)
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts'))
const AddProduct = lazy(() => import('./pages/admin/AddProduct'))
const EditProduct = lazy(() => import('./pages/admin/EditProduct'))
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders'))
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'))
const ManageProducts = lazy(() => import('./pages/admin/ManageProducts'))
const ManageOrders = lazy(() => import('./pages/admin/ManageOrders'))
const ManageCustomers = lazy(() => import('./pages/admin/ManageCustomers'))
const Coupons = lazy(() => import('./pages/admin/Coupons'))
const Reports = lazy(() => import('./pages/admin/Reports'))

// Seller Pages (Lazy loaded)
const SellerDashboard = lazy(() => import('./pages/seller/SellerDashboard'))
const SellerProducts = lazy(() => import('./pages/seller/SellerProducts'))
const AddProductSeller = lazy(() => import('./pages/seller/AddProductSeller'))
const EditProductSeller = lazy(() => import('./pages/seller/EditProductSeller'))

// Error Pages
const Unauthorized = lazy(() => import('./pages/Unauthorized'))

// Utils
import { loadUser } from './redux/slices/authSlice'
import SellerProtected from './components/SellerProtected'

function App() {
  const dispatch = useDispatch()

  useEffect(() => {
    dispatch(loadUser())
  }, [dispatch])

  return (
    <HelmetProvider>
      <ErrorBoundary>
        <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow">
          <Suspense fallback={<LoadingSpinner />}>
            <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/category/:category" element={<CategoryProducts />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          
          {/* Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Error Routes */}
          <Route path="/unauthorized" element={<Unauthorized />} />
          
          {/* Dashboard Protected Routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }>
            <Route path="orders" element={<Orders />} />
            <Route path="addresses" element={<Addresses />} />
            <Route path="wishlist" element={<Wishlist />} />
            <Route path="profile" element={<ProfileSettings />} />
          </Route>
          
          {/* Admin Protected Routes */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute adminOnly={true}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin/products" element={
            <ProtectedRoute adminOnly={true}>
              <AdminProducts />
            </ProtectedRoute>
          } />
          <Route path="/admin/products/add" element={
            <ProtectedRoute adminOnly={true}>
              <AddProduct />
            </ProtectedRoute>
          } />
          <Route path="/admin/products/edit/:id" element={
            <ProtectedRoute adminOnly={true}>
              <EditProduct />
            </ProtectedRoute>
          } />
          <Route path="/admin/orders" element={
            <ProtectedRoute adminOnly={true}>
              <AdminOrders />
            </ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute adminOnly={true}>
              <AdminUsers />
            </ProtectedRoute>
          } />
          <Route path="/admin/manage-products" element={
            <ProtectedRoute adminOnly={true}>
              <ManageProducts />
            </ProtectedRoute>
          } />
          <Route path="/admin/manage-orders" element={
            <ProtectedRoute adminOnly={true}>
              <ManageOrders />
            </ProtectedRoute>
          } />
          <Route path="/admin/manage-customers" element={
            <ProtectedRoute adminOnly={true}>
              <ManageCustomers />
            </ProtectedRoute>
          } />
          <Route path="/admin/coupons" element={
            <ProtectedRoute adminOnly={true}>
              <Coupons />
            </ProtectedRoute>
          } />
          <Route path="/admin/reports" element={
            <ProtectedRoute adminOnly={true}>
              <Reports />
            </ProtectedRoute>
          } />
          
          {/* Seller Protected Routes */}
          <Route path="/seller/dashboard" element={
            <SellerProtected>
              <SellerDashboard />
            </SellerProtected>
          } />
          <Route path="/seller/products" element={
            <SellerProtected>
              <SellerProducts />
            </SellerProtected>
          } />
          <Route path="/seller/products/add" element={
            <SellerProtected>
              <AddProductSeller />
            </SellerProtected>
          } />
          <Route path="/seller/products/edit/:id" element={
            <SellerProtected>
              <EditProductSeller />
            </SellerProtected>
          } />
        </Routes>
          </Suspense>
        </main>
        <Footer />
        
        {/* Toast Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              theme: {
                primary: '#10B981',
              },
            },
            error: {
              duration: 4000,
              theme: {
                primary: '#EF4444',
              },
            },
          }}
        />
        </div>
      </ErrorBoundary>
    </HelmetProvider>
  )
}

export default App