import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useSearchParams } from 'react-router-dom'
import {
  getSellerProducts,
  deleteSellerProduct,
  updateFilters,
  resetFilters,
  clearSellerError,
  clearSellerSuccess,
  selectSellerProducts,
  selectSellerLoading,
  selectSellerError,
  selectSellerSuccess,
  selectFilters,
  selectPagination
} from '../../redux/slices/sellerSlice'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  XCircleIcon,
  ShoppingBagIcon
} from '@heroicons/react/24/outline'

const SellerProducts = () => {
  const dispatch = useDispatch()
  const [searchParams, setSearchParams] = useSearchParams()
  const [showFilters, setShowFilters] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [productToDelete, setProductToDelete] = useState(null)

  const products = useSelector(selectSellerProducts)
  const loading = useSelector(selectSellerLoading)
  const error = useSelector(selectSellerError)
  const success = useSelector(selectSellerSuccess)
  const filters = useSelector(selectFilters)
  const { totalProducts, totalPages, currentPage } = useSelector(selectPagination)

  // Load products on component mount and filter changes
  useEffect(() => {
    const params = Object.fromEntries(searchParams.entries())
    dispatch(updateFilters(params))
    dispatch(getSellerProducts({ 
      page: params.page || 1, 
      limit: 12, 
      filters: params 
    }))
  }, [dispatch, searchParams])

  // Clear messages after delay
  useEffect(() => {
    if (success || error) {
      const timer = setTimeout(() => {
        dispatch(clearSellerError())
        dispatch(clearSellerSuccess())
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [success, error, dispatch])

  const handleSearch = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const search = formData.get('search')
    updateSearchParams({ search, page: 1 })
  }

  const handleFilterChange = (filterName, value) => {
    updateSearchParams({ [filterName]: value, page: 1 })
  }

  const updateSearchParams = (newParams) => {
    const current = Object.fromEntries(searchParams.entries())
    const updated = { ...current, ...newParams }
    
    // Remove empty values
    Object.keys(updated).forEach(key => {
      if (!updated[key] || updated[key] === '') {
        delete updated[key]
      }
    })
    
    setSearchParams(updated)
  }

  const handleClearFilters = () => {
    dispatch(resetFilters())
    setSearchParams({})
  }

  const handleDeleteClick = (product) => {
    setProductToDelete(product)
    setShowDeleteModal(true)
  }

  const handleDeleteConfirm = async () => {
    if (productToDelete) {
      await dispatch(deleteSellerProduct(productToDelete._id))
      setShowDeleteModal(false)
      setProductToDelete(null)
    }
  }

  const getStatusIcon = (product) => {
    if (!product.isApproved) {
      return <ClockIcon className="h-4 w-4 text-yellow-500" />
    }
    if (product.isActive) {
      return <CheckCircleIcon className="h-4 w-4 text-green-500" />
    }
    return <XCircleIcon className="h-4 w-4 text-red-500" />
  }

  const getStatusText = (product) => {
    if (!product.isApproved) return 'Pending Approval'
    if (product.isActive) return 'Active'
    return 'Inactive'
  }

  const getStatusColor = (product) => {
    if (!product.isApproved) return 'bg-yellow-100 text-yellow-800'
    if (product.isActive) return 'bg-green-100 text-green-800'
    return 'bg-red-100 text-red-800'
  }

  if (loading && products.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Products</h1>
              <p className="mt-2 text-gray-600">Manage your product inventory</p>
            </div>
            <Link
              to="/seller/products/add"
              className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
            >
              <PlusIcon className="h-5 w-5 mr-2" />
              Add Product
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success/Error Messages */}
        {success && (
          <div className="mb-6 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
            Operation completed successfully!
          </div>
        )}
        
        {error && (
          <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="p-6">
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="mb-4">
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  name="search"
                  placeholder="Search products by name, description, or SKU..."
                  defaultValue={filters.search}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 px-4 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700"
                >
                  Search
                </button>
              </div>
            </form>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center text-gray-600 hover:text-gray-900"
            >
              <FunnelIcon className="h-5 w-5 mr-2" />
              Filters {showFilters ? '(Hide)' : '(Show)'}
            </button>

            {/* Filters */}
            {showFilters && (
              <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4">
                <select
                  value={filters.category || ''}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">All Categories</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Clothing">Clothing</option>
                  <option value="Home & Garden">Home & Garden</option>
                  <option value="Sports & Outdoors">Sports & Outdoors</option>
                  <option value="Books">Books</option>
                  <option value="Beauty & Personal Care">Beauty & Personal Care</option>
                </select>

                <select
                  value={filters.isApproved || ''}
                  onChange={(e) => handleFilterChange('isApproved', e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">All Approval Status</option>
                  <option value="true">Approved</option>
                  <option value="false">Pending</option>
                </select>

                <select
                  value={filters.isActive || ''}
                  onChange={(e) => handleFilterChange('isActive', e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">All Active Status</option>
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>

                <button
                  onClick={handleClearFilters}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Products Count */}
        <div className="mb-4">
          <p className="text-gray-600">
            Showing {products.length} of {totalProducts} products
          </p>
        </div>

        {/* Products Grid */}
        {products.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <ShoppingBagIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
            <p className="text-gray-600 mb-4">
              {filters.search || filters.category ? 
                'Try adjusting your search or filters' : 
                'Get started by adding your first product'
              }
            </p>
            <Link
              to="/seller/products/add"
              className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
            >
              <PlusIcon className="h-5 w-5 mr-2" />
              Add Product
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <div key={product._id} className="bg-white rounded-lg shadow overflow-hidden">
                  <div className="aspect-w-16 aspect-h-9">
                    <img
                      src={product.images?.[0]?.url || '/api/placeholder/300/200'}
                      alt={product.title}
                      className="w-full h-48 object-cover"
                    />
                  </div>
                  
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-lg font-medium text-gray-900 truncate flex-1">
                        {product.title}
                      </h3>
                      <div className="flex items-center ml-2">
                        {getStatusIcon(product)}
                      </div>
                    </div>
                    
                    <p className="text-gray-600 text-sm mb-2 line-clamp-2">
                      {product.description}
                    </p>
                    
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xl font-bold text-gray-900">
                        ${product.price}
                      </span>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(product)}`}>
                        {getStatusText(product)}
                      </span>
                    </div>
                    
                    <div className="text-sm text-gray-600 mb-4">
                      <p>Stock: {product.stock}</p>
                      <p>Category: {product.category}</p>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex space-x-2">
                        <Link
                          to={`/products/${product._id}`}
                          className="p-2 text-gray-400 hover:text-blue-600"
                          title="View Product"
                        >
                          <EyeIcon className="h-4 w-4" />
                        </Link>
                        <Link
                          to={`/seller/products/edit/${product._id}`}
                          className="p-2 text-gray-400 hover:text-indigo-600"
                          title="Edit Product"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => handleDeleteClick(product)}
                          className="p-2 text-gray-400 hover:text-red-600"
                          title="Delete Product"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                      
                      <span className="text-xs text-gray-500">
                        {new Date(product.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 flex justify-center">
                <nav className="flex items-center space-x-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => updateSearchParams({ page })}
                      className={`px-3 py-2 rounded-md text-sm font-medium ${
                        currentPage === page
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </nav>
              </div>
            )}
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <ExclamationTriangleIcon className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Delete Product</h3>
              <p className="text-gray-600 mb-4">
                Are you sure you want to delete "{productToDelete?.title}"? This action cannot be undone.
              </p>
              <div className="flex justify-center space-x-4">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteConfirm}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default SellerProducts