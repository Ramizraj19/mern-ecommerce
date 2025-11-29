import { Link } from 'react-router-dom'
import { useState } from 'react'
import { FiStar, FiShoppingCart, FiHeart, FiEye } from 'react-icons/fi'

const ProductCard = ({ 
  product, 
  onAddToCart, 
  showAdminActions = false, 
  onToggleStatus, 
  onEdit, 
  onDelete,
  showWishlist = false,
  viewMode = 'grid'
}) => {
  const [isWishlisted, setIsWishlisted] = useState(false)
  
  const discountPercentage = product.discountPrice 
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0

  const effectivePrice = product.discountPrice || product.price

  const toggleWishlist = () => {
    setIsWishlisted(!isWishlisted)
    // TODO: Implement wishlist API call
  }

  // List view layout
  if (viewMode === 'list') {
    return (
      <div className="card p-6 group hover:shadow-lg transition-all duration-300">
        <div className="flex gap-6">
          {/* Product Image */}
          <div className="relative flex-shrink-0">
            <Link to={`/product/${product.slug || product._id}`}>
              <div className="w-32 h-32 rounded-lg overflow-hidden">
                {product.images && product.images.length > 0 ? (
                  <img
                    src={product.images[0].url}
                    alt={product.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                    <span className="text-gray-400 text-sm">No Image</span>
                  </div>
                )}
              </div>
            </Link>
            
            {/* Wishlist Button */}
            {showWishlist && (
              <button
                onClick={toggleWishlist}
                className={`absolute top-2 right-2 p-2 rounded-full transition-colors ${
                  isWishlisted 
                    ? 'bg-red-500 text-white' 
                    : 'bg-white text-gray-400 hover:text-red-500'
                } shadow-md`}
              >
                <FiHeart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>

          {/* Product Info */}
          <div className="flex-1">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <Link to={`/product/${product.slug || product._id}`}>
                  <h3 className="font-semibold text-lg text-gray-900 mb-2 hover:text-primary-600 transition-colors">
                    {product.title}
                  </h3>
                </Link>
                
                <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                  {product.description}
                </p>
                
                {/* Rating */}
                <div className="flex items-center mb-3">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <FiStar
                        key={i}
                        className={`w-4 h-4 ${
                          i < Math.floor(product.averageRating || 0)
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-gray-500 ml-2">
                    {product.averageRating > 0 ? `${product.averageRating?.toFixed(1)}` : 'No reviews'}
                    {product.numReviews > 0 && ` (${product.numReviews})`}
                  </span>
                </div>
              </div>

              {/* Price and Actions */}
              <div className="text-right">
                <div className="mb-3">
                  {discountPercentage > 0 && (
                    <div className="text-sm text-gray-500 line-through mb-1">
                      ${product.price?.toFixed(2)}
                    </div>
                  )}
                  <div className="text-xl font-bold text-gray-900">
                    ${effectivePrice?.toFixed(2)}
                  </div>
                  {discountPercentage > 0 && (
                    <div className="text-sm text-green-600 font-medium">
                      Save {discountPercentage}%
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                {!showAdminActions && (
                  <div className="flex space-x-2">
                    <Link
                      to={`/product/${product.slug || product._id}`}
                      className="btn-secondary flex items-center space-x-2 px-4 py-2"
                    >
                      <FiEye className="w-4 h-4" />
                      <span>View</span>
                    </Link>
                    <button
                      onClick={() => onAddToCart && onAddToCart(product)}
                      disabled={product.stock === 0}
                      className={`btn-primary flex items-center space-x-2 px-4 py-2 ${
                        product.stock === 0 ? 'opacity-50 cursor-not-allowed' : ''
                      }`}
                    >
                      <FiShoppingCart className="w-4 h-4" />
                      <span>{product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Grid view layout (default)
  return (
    <div className="card group hover:shadow-xl transition-all duration-300">
      <div className="relative overflow-hidden">
        {/* Product Image */}
        <Link to={`/product/${product.slug || product._id}`}>
          <div className="aspect-square">
            {product.images && product.images.length > 0 ? (
              <img
                src={product.images[0].url}
                alt={product.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                <span className="text-gray-400">No Image</span>
              </div>
            )}
          </div>
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col space-y-2">
          {discountPercentage > 0 && (
            <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-md font-semibold">
              -{discountPercentage}%
            </span>
          )}
          {product.isFeatured && (
            <span className="bg-primary-500 text-white text-xs px-2 py-1 rounded-md font-semibold">
              Featured
            </span>
          )}
          {product.stock === 0 && (
            <span className="bg-gray-500 text-white text-xs px-2 py-1 rounded-md font-semibold">
              Out of Stock
            </span>
          )}
          {!product.isActive && showAdminActions && (
            <span className="bg-red-600 text-white text-xs px-2 py-1 rounded-md font-semibold">
              Inactive
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="absolute top-3 right-3 flex flex-col space-y-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          {showWishlist && (
            <button
              onClick={toggleWishlist}
              className={`p-2 rounded-full shadow-md transition-colors ${
                isWishlisted 
                  ? 'bg-red-500 text-white' 
                  : 'bg-white text-gray-600 hover:bg-red-50 hover:text-red-500'
              }`}
              title={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <FiHeart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
          )}
          <Link 
            to={`/product/${product.slug || product._id}`}
            className="p-2 bg-white rounded-full shadow-md hover:bg-gray-50"
          >
            <FiEye className="w-4 h-4 text-gray-600" />
          </Link>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4">
        {/* Brand */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-500 uppercase tracking-wide">
            {product.brand}
          </span>
          {showAdminActions && (
            <div className="flex space-x-1">
              <button
                onClick={() => onEdit(product)}
                className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded"
              >
                Edit
              </button>
              <button
                onClick={() => onToggleStatus(product._id)}
                className={`text-xs px-2 py-1 rounded ${
                  product.isActive 
                    ? 'bg-green-100 text-green-600' 
                    : 'bg-red-100 text-red-600'
                }`}
              >
                {product.isActive ? 'Active' : 'Inactive'}
              </button>
              <button
                onClick={() => onDelete(product._id)}
                className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded"
              >
                Delete
              </button>
            </div>
          )}
        </div>

        {/* Title */}
        <Link to={`/product/${product.slug || product._id}`}>
          <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 hover:text-primary-600 transition-colors">
            {product.title}
          </h3>
        </Link>

        {/* Rating */}
        <div className="flex items-center mb-3">
          <div className="flex items-center">
            {[...Array(5)].map((_, i) => (
              <FiStar
                key={i}
                className={`w-4 h-4 ${
                  i < Math.floor(product.ratings)
                    ? 'text-yellow-400 fill-current'
                    : 'text-gray-300'
                }`}
              />
            ))}
          </div>
          <span className="text-sm text-gray-500 ml-2">
            {product.ratings > 0 ? `${product.ratings}` : 'No reviews'}
            {product.numOfReviews > 0 && ` (${product.numOfReviews})`}
          </span>
        </div>

        {/* Price */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <span className="text-lg font-bold text-gray-900">
              ${effectivePrice.toFixed(2)}
            </span>
            {product.discountPrice && (
              <span className="text-sm text-gray-500 line-through">
                ${product.price.toFixed(2)}
              </span>
            )}
          </div>
          {showAdminActions && (
            <span className="text-sm text-gray-500">
              Stock: {product.stock}
            </span>
          )}
        </div>

        {/* Add to Cart Button */}
        {!showAdminActions && (
          <button
            onClick={() => onAddToCart && onAddToCart(product)}
            disabled={product.stock === 0}
            className={`w-full btn-primary flex items-center justify-center space-x-2 ${
              product.stock === 0 ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            <FiShoppingCart className="w-4 h-4" />
            <span>{product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}</span>
          </button>
        )}

        {/* Admin Info */}
        {showAdminActions && (
          <div className="text-xs text-gray-500 mt-2">
            <div>Created: {new Date(product.createdAt).toLocaleDateString()}</div>
            <div>Category: {product.category}</div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ProductCard