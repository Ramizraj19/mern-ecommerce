import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { getWishlist, removeFromWishlist, clearWishlist } from '../redux/slices/productSlice'
import { addToCart } from '../redux/slices/cartSlice'
import { 
  HeartIcon,
  ShoppingCartIcon,
  XMarkIcon,
  TrashIcon,
  EyeIcon,
  ShareIcon,
  ShoppingBagIcon
} from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid'
import toast from 'react-hot-toast'

const Wishlist = () => {
  const dispatch = useDispatch()
  const { wishlist, isLoading } = useSelector(state => state.products)
  const { isAuthenticated } = useSelector(state => state.auth)
  
  const [viewMode, setViewMode] = useState('grid') // 'grid' or 'list'
  const [sortBy, setSortBy] = useState('newest')

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(getWishlist())
    }
  }, [dispatch, isAuthenticated])

  const handleRemoveFromWishlist = (productId, productName) => {
    if (window.confirm(`Remove "${productName}" from your wishlist?`)) {
      dispatch(removeFromWishlist(productId))
    }
  }

  const handleAddToCart = (product) => {
    dispatch(addToCart({ 
      productId: product._id, 
      quantity: 1 
    }))
    toast.success('Added to cart!')
  }

  const handleClearWishlist = () => {
    if (window.confirm('Are you sure you want to clear your entire wishlist?')) {
      dispatch(clearWishlist())
    }
  }

  const handleShareProduct = (product) => {
    if (navigator.share) {
      navigator.share({
        title: product.title,
        text: `Check out this product: ${product.title}`,
        url: `${window.location.origin}/products/${product.slug}`
      })
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(`${window.location.origin}/products/${product.slug}`)
      toast.success('Product link copied to clipboard!')
    }
  }

  const sortedWishlist = [...wishlist].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return (a.discountPrice || a.price) - (b.discountPrice || b.price)
      case 'price-high':
        return (b.discountPrice || b.price) - (a.discountPrice || a.price)
      case 'name':
        return a.title.localeCompare(b.title)
      case 'rating':
        return b.rating - a.rating
      case 'newest':
      default:
        return new Date(b.createdAt) - new Date(a.createdAt)
    }
  })

  if (!isAuthenticated) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <HeartIcon className="h-16 w-16 mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Please login to view your wishlist</h3>
        <p className="text-gray-600 mb-4">
          Save your favorite items by logging into your account.
        </p>
        <Link 
          to="/login"
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Login Now
        </Link>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading your wishlist...</p>
      </div>
    )
  }

  if (wishlist.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <HeartIcon className="h-16 w-16 mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Your wishlist is empty</h3>
        <p className="text-gray-600 mb-4">
          Start adding items to your wishlist to save them for later.
        </p>
        <Link 
          to="/products"
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center gap-2"
        >
          <ShoppingBagIcon className="h-4 w-4" />
          Browse Products
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <HeartSolid className="h-8 w-8 text-red-500" />
            My Wishlist ({wishlist.length} items)
          </h1>
          
          {wishlist.length > 0 && (
            <button
              onClick={handleClearWishlist}
              className="text-red-600 hover:text-red-800 flex items-center gap-2 text-sm"
            >
              <TrashIcon className="h-4 w-4" />
              Clear Wishlist
            </button>
          )}
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          {/* Sort Options */}
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium text-gray-700">Sort by:</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            >
              <option value="newest">Newest First</option>
              <option value="name">Name A-Z</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg ${
                viewMode === 'grid'
                  ? 'bg-blue-100 text-blue-600'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg ${
                viewMode === 'list'
                  ? 'bg-blue-100 text-blue-600'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Products Grid/List */}
      <div className="bg-white rounded-lg shadow-sm">
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
            {sortedWishlist.map((product) => (
              <div key={product._id} className="border border-gray-200 rounded-lg hover:shadow-lg transition-shadow duration-300">
                <div className="relative group">
                  <Link to={`/products/${product.slug}`}>
                    <img
                      src={product.images[0]?.url}
                      alt={product.title}
                      className="w-full h-48 object-cover rounded-t-lg"
                    />
                  </Link>
                  
                  {/* Action Buttons */}
                  <div className="absolute top-3 right-3 flex flex-col gap-2">
                    <button
                      onClick={() => handleRemoveFromWishlist(product._id, product.title)}
                      className="p-2 bg-white rounded-full shadow-lg hover:bg-red-50 transition-colors"
                      title="Remove from wishlist"
                    >
                      <XMarkIcon className="h-4 w-4 text-red-600" />
                    </button>
                    <button
                      onClick={() => handleShareProduct(product)}
                      className="p-2 bg-white rounded-full shadow-lg hover:bg-gray-50 transition-colors"
                      title="Share product"
                    >
                      <ShareIcon className="h-4 w-4 text-gray-600" />
                    </button>
                  </div>

                  {/* Discount Badge */}
                  {product.discountPrice && (
                    <div className="absolute top-3 left-3 bg-red-500 text-white px-2 py-1 rounded text-sm font-semibold">
                      {Math.round(((product.price - product.discountPrice) / product.price) * 100)}% OFF
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <Link 
                    to={`/products/${product.slug}`}
                    className="text-lg font-semibold text-gray-900 hover:text-blue-600 block mb-2 line-clamp-2"
                  >
                    {product.title}
                  </Link>

                  <p className="text-sm text-gray-600 mb-2">{product.brand}</p>

                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-gray-900">
                        ${product.discountPrice || product.price}
                      </span>
                      {product.discountPrice && (
                        <span className="text-sm text-gray-500 line-through">
                          ${product.price}
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <svg
                          key={star}
                          className={`w-4 h-4 ${
                            star <= Math.floor(product.rating)
                              ? 'text-yellow-400 fill-current'
                              : 'text-gray-300'
                          }`}
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                      <span className="text-xs text-gray-600 ml-1">
                        ({product.numReviews})
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={product.stock === 0}
                      className="flex-1 bg-blue-600 text-white py-2 px-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-1 text-sm"
                    >
                      <ShoppingCartIcon className="h-4 w-4" />
                      {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                    
                    <Link
                      to={`/products/${product.slug}`}
                      className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center"
                      title="View Details"
                    >
                      <EyeIcon className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {sortedWishlist.map((product) => (
              <div key={product._id} className="p-6 flex items-center gap-6">
                <Link to={`/products/${product.slug}`} className="flex-shrink-0">
                  <img
                    src={product.images[0]?.url}
                    alt={product.title}
                    className="w-24 h-24 object-cover rounded-lg"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <Link 
                    to={`/products/${product.slug}`}
                    className="text-lg font-semibold text-gray-900 hover:text-blue-600 block mb-1"
                  >
                    {product.title}
                  </Link>
                  <p className="text-sm text-gray-600 mb-2">{product.brand}</p>
                  <p className="text-sm text-gray-500 line-clamp-2">{product.description}</p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg font-bold text-gray-900">
                        ${product.discountPrice || product.price}
                      </span>
                      {product.discountPrice && (
                        <span className="text-sm text-gray-500 line-through">
                          ${product.price}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <svg
                          key={star}
                          className={`w-3 h-3 ${
                            star <= Math.floor(product.rating)
                              ? 'text-yellow-400 fill-current'
                              : 'text-gray-300'
                          }`}
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                      <span className="text-xs text-gray-600 ml-1">
                        ({product.numReviews})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={product.stock === 0}
                      className="bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2 text-sm"
                    >
                      <ShoppingCartIcon className="h-4 w-4" />
                      {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                    
                    <button
                      onClick={() => handleShareProduct(product)}
                      className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                      title="Share product"
                    >
                      <ShareIcon className="h-4 w-4 text-gray-600" />
                    </button>
                    
                    <button
                      onClick={() => handleRemoveFromWishlist(product._id, product.title)}
                      className="p-2 border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
                      title="Remove from wishlist"
                    >
                      <XMarkIcon className="h-4 w-4 text-red-600" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Wishlist