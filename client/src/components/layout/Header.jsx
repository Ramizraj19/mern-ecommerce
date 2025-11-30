import { Link, useNavigate } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { FiShoppingCart, FiUser, FiMenu, FiX, FiSearch, FiLogOut, FiSettings, FiHeart, FiPackage, FiUsers, FiTag, FiBarChart } from 'react-icons/fi'
import { logoutUser } from '../../redux/slices/authSlice'
import SearchBar from '../SearchBar'

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const userMenuRef = useRef(null)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  
  const { cartItems = [] } = useSelector((state) => state.cart || {})
  const { user, isAuthenticated } = useSelector((state) => state.auth || {})
  
  const cartItemsCount = Array.isArray(cartItems) ? cartItems.reduce((acc, item) => acc + item.quantity, 0) : 0
  
  const handleLogout = () => {
    dispatch(logoutUser())
    toast.success('Logged out successfully')
    navigate('/')
    setIsUserMenuOpen(false)
  }

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="container-custom">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">E</span>
            </div>
            <span className="text-xl font-bold text-gradient">
              MERN Store
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-6">
            <Link 
              to="/" 
              className="text-gray-700 hover:text-primary-600 transition-colors font-medium"
            >
              Home
            </Link>
            <Link 
              to="/products" 
              className="text-gray-700 hover:text-primary-600 transition-colors font-medium"
            >
              All Products
            </Link>
            
            {/* Category Dropdown */}
            <div className="relative group">
              <button className="text-gray-700 hover:text-primary-600 transition-colors font-medium flex items-center">
                Categories
                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <div className="py-2">
                  <Link to="/products?category=Electronics" className="block px-4 py-2 text-gray-700 hover:bg-gray-50">Electronics</Link>
                  <Link to="/products?category=Clothing" className="block px-4 py-2 text-gray-700 hover:bg-gray-50">Clothing</Link>
                  <Link to="/products?category=Home%20%26%20Garden" className="block px-4 py-2 text-gray-700 hover:bg-gray-50">Home & Garden</Link>
                  <Link to="/products?category=Sports%20%26%20Outdoors" className="block px-4 py-2 text-gray-700 hover:bg-gray-50">Sports & Outdoors</Link>
                  <Link to="/products?category=Books" className="block px-4 py-2 text-gray-700 hover:bg-gray-50">Books</Link>
                  <Link to="/products?category=Beauty%20%26%20Personal%20Care" className="block px-4 py-2 text-gray-700 hover:bg-gray-50">Beauty & Care</Link>
                </div>
              </div>
            </div>
          </nav>

          {/* Search Bar - Desktop */}
          <div className="hidden md:block flex-1 max-w-md mx-6">
            <SearchBar />
          </div>

          {/* Desktop Right Side */}
          <div className="hidden md:flex items-center space-x-2">
            {/* Wishlist */}
            <Link 
              to="/wishlist" 
              className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Wishlist"
            >
              <FiHeart className="w-6 h-6 text-gray-700" />
              {/* TODO: Add wishlist count */}
            </Link>
            
            {/* Cart */}
            <Link 
              to="/cart" 
              className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Shopping Cart"
            >
              <FiShoppingCart className="w-6 h-6 text-gray-700" />
              {cartItemsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {cartItemsCount}
                </span>
              )}
            </Link>
            
            {isAuthenticated ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center space-x-2 hover:bg-gray-100 rounded-lg p-2"
                >
                  <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold text-primary-600">
                      {user?.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <span className="text-gray-700">{user?.name}</span>
                </button>
                
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-50">
                    <Link
                      to="/dashboard"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      <FiUser className="w-4 h-4 mr-3" />
                      Dashboard
                    </Link>
                    {user?.role === 'admin' && (
                      <>
                        <Link
                          to="/admin/dashboard"
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <FiSettings className="w-4 h-4 mr-3" />
                          Admin Dashboard
                        </Link>
                        <Link
                          to="/admin/manage-products"
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <FiPackage className="w-4 h-4 mr-3" />
                          Manage Products
                        </Link>
                        <Link
                          to="/admin/manage-orders"
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <FiShoppingCart className="w-4 h-4 mr-3" />
                          Manage Orders
                        </Link>
                        <Link
                          to="/admin/manage-customers"
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <FiUsers className="w-4 h-4 mr-3" />
                          Manage Customers
                        </Link>
                        <Link
                          to="/admin/coupons"
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <FiTag className="w-4 h-4 mr-3" />
                          Coupons
                        </Link>
                        <Link
                          to="/admin/reports"
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <FiBarChart className="w-4 h-4 mr-3" />
                          Analytics & Reports
                        </Link>
                      </>
                    )}
                    <hr className="my-2" />
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <FiLogOut className="w-4 h-4 mr-3" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link to="/login" className="btn-secondary">
                  Login
                </Link>
                <Link to="/register" className="btn-primary">
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? (
              <FiX className="w-6 h-6 text-gray-700" />
            ) : (
              <FiMenu className="w-6 h-6 text-gray-700" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t">
            <div className="space-y-4">
              <Link 
                to="/" 
                className="block text-gray-700 hover:text-primary-600"
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </Link>
              <Link 
                to="/products" 
                className="block text-gray-700 hover:text-primary-600"
                onClick={() => setIsMenuOpen(false)}
              >
                Products
              </Link>
              <Link 
                to="/cart" 
                className="flex items-center text-gray-700 hover:text-primary-600"
                onClick={() => setIsMenuOpen(false)}
              >
                <FiShoppingCart className="w-5 h-5 mr-2" />
                Cart ({cartItemsCount})
              </Link>
              
              {isAuthenticated ? (
                <div className="space-y-2">
                  <Link 
                    to="/dashboard" 
                    className="flex items-center text-gray-700 hover:text-primary-600"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <FiUser className="w-5 h-5 mr-2" />
                    {user?.name} - Dashboard
                  </Link>
                  {user?.role === 'admin' && (
                    <Link 
                      to="/admin/dashboard" 
                      className="flex items-center text-gray-700 hover:text-primary-600"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <FiSettings className="w-5 h-5 mr-2" />
                      Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      handleLogout()
                      setIsMenuOpen(false)
                    }}
                    className="flex items-center text-red-600 hover:text-red-800"
                  >
                    <FiLogOut className="w-5 h-5 mr-2" />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex space-x-2">
                  <Link to="/login" className="btn-secondary flex-1 text-center">
                    Login
                  </Link>
                  <Link to="/register" className="btn-primary flex-1 text-center">
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  )
}

export default Header