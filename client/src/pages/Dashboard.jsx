import React, { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate, Outlet, useLocation } from 'react-router-dom'
import { getUserOrders } from '../redux/slices/orderSlice'
import { 
  UserIcon, 
  ShoppingBagIcon, 
  MapPinIcon, 
  HeartIcon,
  CogIcon,
  LockClosedIcon,
  DocumentTextIcon,
  ChartBarIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline'
import { logout } from '../redux/slices/authSlice'
import toast from 'react-hot-toast'

const Dashboard = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useSelector(state => state.auth)
  const { orders, isLoading } = useSelector(state => state.orders)
  
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalSpent: 0,
    pendingOrders: 0,
    deliveredOrders: 0
  })

  useEffect(() => {
    // Fetch user orders for dashboard stats
    dispatch(getUserOrders({ limit: 50 }))
  }, [dispatch])

  useEffect(() => {
    if (orders.length > 0) {
      const totalOrders = orders.length
      const totalSpent = orders.reduce((sum, order) => sum + order.pricing.total, 0)
      const pendingOrders = orders.filter(order => ['pending', 'confirmed', 'processing'].includes(order.status)).length
      const deliveredOrders = orders.filter(order => order.status === 'delivered').length

      setStats({
        totalOrders,
        totalSpent,
        pendingOrders,
        deliveredOrders
      })
    }
  }, [orders])

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      dispatch(logout())
      navigate('/')
      toast.success('Logged out successfully')
    }
  }

  const navigationItems = [
    { 
      path: '/dashboard', 
      name: 'Overview', 
      icon: ChartBarIcon,
      exact: true 
    },
    { 
      path: '/dashboard/orders', 
      name: 'My Orders', 
      icon: ShoppingBagIcon 
    },
    { 
      path: '/dashboard/addresses', 
      name: 'Addresses', 
      icon: MapPinIcon 
    },
    { 
      path: '/dashboard/wishlist', 
      name: 'Wishlist', 
      icon: HeartIcon 
    },
    { 
      path: '/dashboard/profile', 
      name: 'Profile Settings', 
      icon: UserIcon 
    }
  ]

  const isActiveRoute = (path, exact = false) => {
    if (exact) {
      return location.pathname === path
    }
    return location.pathname.startsWith(path)
  }

  const isDashboardHome = location.pathname === '/dashboard'

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
              {/* User Profile Header */}
              <div className="flex items-center gap-4 mb-6 pb-6 border-b">
                <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                  <UserIcon className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h2 className="font-semibold text-gray-900">{user?.name}</h2>
                  <p className="text-sm text-gray-600">{user?.email}</p>
                </div>
              </div>

              {/* Navigation */}
              <nav className="space-y-2 mb-6">
                {navigationItems.map((item) => {
                  const Icon = item.icon
                  const isActive = isActiveRoute(item.path, item.exact)
                  
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                        isActive
                          ? 'bg-blue-50 text-blue-600 font-medium'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      {item.name}
                    </Link>
                  )
                })}
              </nav>

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <ArrowRightOnRectangleIcon className="h-5 w-5" />
                Logout
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {isDashboardHome ? (
              /* Dashboard Overview */
              <div className="space-y-8">
                {/* Welcome Section */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">
                    Welcome back, {user?.name}!
                  </h1>
                  <p className="text-gray-600">
                    Here's what's happening with your account today.
                  </p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-white p-6 rounded-lg shadow-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Total Orders</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.totalOrders}</p>
                      </div>
                      <div className="p-3 bg-blue-100 rounded-full">
                        <ShoppingBagIcon className="h-6 w-6 text-blue-600" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-lg shadow-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Total Spent</p>
                        <p className="text-2xl font-bold text-gray-900">${stats.totalSpent.toFixed(2)}</p>
                      </div>
                      <div className="p-3 bg-green-100 rounded-full">
                        <DocumentTextIcon className="h-6 w-6 text-green-600" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-lg shadow-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Pending Orders</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.pendingOrders}</p>
                      </div>
                      <div className="p-3 bg-yellow-100 rounded-full">
                        <CogIcon className="h-6 w-6 text-yellow-600" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-lg shadow-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Delivered</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.deliveredOrders}</p>
                      </div>
                      <div className="p-3 bg-purple-100 rounded-full">
                        <HeartIcon className="h-6 w-6 text-purple-600" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recent Orders */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Recent Orders</h2>
                    <Link
                      to="/dashboard/orders"
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      View All Orders
                    </Link>
                  </div>

                  {isLoading ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="animate-pulse">
                          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                        </div>
                      ))}
                    </div>
                  ) : orders.length > 0 ? (
                    <div className="space-y-4">
                      {orders.slice(0, 5).map((order) => (
                        <div key={order._id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                          <div className="flex items-center gap-4">
                            <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                            <div>
                              <p className="font-medium text-gray-900">Order #{order.orderNumber}</p>
                              <p className="text-sm text-gray-600">
                                {new Date(order.createdAt).toLocaleDateString()} • {order.items.length} items
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-gray-900">${order.pricing.total}</p>
                            <span className={`inline-flex px-2 py-1 text-xs rounded-full ${
                              order.status === 'delivered' 
                                ? 'bg-green-100 text-green-800'
                                : order.status === 'cancelled'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <ShoppingBagIcon className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                      <p className="text-gray-600">No orders yet</p>
                      <Link
                        to="/products"
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium mt-2 inline-block"
                      >
                        Start Shopping
                      </Link>
                    </div>
                  )}
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Link
                    to="/dashboard/profile"
                    className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-blue-100 rounded-full">
                        <UserIcon className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Update Profile</h3>
                        <p className="text-sm text-gray-600">Manage your account settings</p>
                      </div>
                    </div>
                  </Link>

                  <Link
                    to="/dashboard/addresses"
                    className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-green-100 rounded-full">
                        <MapPinIcon className="h-6 w-6 text-green-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Manage Addresses</h3>
                        <p className="text-sm text-gray-600">Add or edit delivery addresses</p>
                      </div>
                    </div>
                  </Link>

                  <Link
                    to="/dashboard/wishlist"
                    className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-red-100 rounded-full">
                        <HeartIcon className="h-6 w-6 text-red-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">View Wishlist</h3>
                        <p className="text-sm text-gray-600">See your saved items</p>
                      </div>
                    </div>
                  </Link>
                </div>
              </div>
            ) : (
              /* Nested Routes Content */
              <Outlet />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard