import { useState, useEffect } from 'react'
import { FiChevronDown, FiChevronUp, FiStar } from 'react-icons/fi'

const FilterSidebar = ({ filters, onFilterChange, onClearFilters, activeFiltersCount, isMobile = false }) => {
  const [expandedSections, setExpandedSections] = useState({
    category: true,
    price: true,
    brand: false,
    rating: false,
    features: false
  })

  const [priceRange, setPriceRange] = useState({
    min: filters.minPrice || '',
    max: filters.maxPrice || ''
  })

  const categories = [
    'Electronics',
    'Clothing',
    'Home & Garden',
    'Sports & Outdoors',
    'Books',
    'Beauty & Personal Care',
    'Toys & Games',
    'Food & Beverages',
    'Automotive',
    'Health & Wellness',
    'Other'
  ]

  const brands = [
    'Apple',
    'Samsung',
    'Sony',
    'Nike',
    'Adidas',
    'Amazon',
    'Google',
    'Microsoft',
    'Dell',
    'HP'
  ]

  const ratings = [5, 4, 3, 2, 1]

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  const handleFilterUpdate = (key, value) => {
    onFilterChange({
      ...filters,
      [key]: value
    })
  }

  const handlePriceChange = (type, value) => {
    const newPriceRange = {
      ...priceRange,
      [type]: value
    }
    setPriceRange(newPriceRange)
    
    // Update filters
    onFilterChange({
      ...filters,
      minPrice: newPriceRange.min,
      maxPrice: newPriceRange.max
    })
  }

  const FilterSection = ({ title, sectionKey, children }) => (
    <div className="border-b border-gray-200 last:border-b-0">
      <button
        onClick={() => toggleSection(sectionKey)}
        className="flex items-center justify-between w-full py-4 text-left"
      >
        <h3 className="font-semibold text-gray-900">{title}</h3>
        {expandedSections[sectionKey] ? (
          <FiChevronUp className="w-5 h-5 text-gray-500" />
        ) : (
          <FiChevronDown className="w-5 h-5 text-gray-500" />
        )}
      </button>
      {expandedSections[sectionKey] && (
        <div className="pb-4">
          {children}
        </div>
      )}
    </div>
  )

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
        {activeFiltersCount > 0 && (
          <button
            onClick={onClearFilters}
            className="text-sm text-primary-600 hover:text-primary-800 font-medium"
          >
            Clear All ({activeFiltersCount})
          </button>
        )}
      </div>

      <div className="space-y-0">
        {/* Category Filter */}
        <FilterSection title="Category" sectionKey="category">
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="radio"
                name="category"
                value=""
                checked={filters.category === ''}
                onChange={(e) => handleFilterUpdate('category', e.target.value)}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
              />
              <span className="ml-3 text-gray-700">All Categories</span>
            </label>
            {categories.map((category) => (
              <label key={category} className="flex items-center">
                <input
                  type="radio"
                  name="category"
                  value={category}
                  checked={filters.category === category}
                  onChange={(e) => handleFilterUpdate('category', e.target.value)}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                />
                <span className="ml-3 text-gray-700">{category}</span>
              </label>
            ))}
          </div>
        </FilterSection>

        {/* Price Filter */}
        <FilterSection title="Price Range" sectionKey="price">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Min Price
                </label>
                <input
                  type="number"
                  min="0"
                  value={priceRange.min}
                  onChange={(e) => handlePriceChange('min', e.target.value)}
                  placeholder="$0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Max Price
                </label>
                <input
                  type="number"
                  min="0"
                  value={priceRange.max}
                  onChange={(e) => handlePriceChange('max', e.target.value)}
                  placeholder="Any"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </div>
            
            {/* Quick Price Filters */}
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-700">Quick Select:</p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    setPriceRange({ min: '', max: '25' })
                    handleFilterUpdate('minPrice', '')
                    handleFilterUpdate('maxPrice', '25')
                  }}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Under $25
                </button>
                <button
                  onClick={() => {
                    setPriceRange({ min: '25', max: '50' })
                    handleFilterUpdate('minPrice', '25')
                    handleFilterUpdate('maxPrice', '50')
                  }}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  $25 - $50
                </button>
                <button
                  onClick={() => {
                    setPriceRange({ min: '50', max: '100' })
                    handleFilterUpdate('minPrice', '50')
                    handleFilterUpdate('maxPrice', '100')
                  }}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  $50 - $100
                </button>
                <button
                  onClick={() => {
                    setPriceRange({ min: '100', max: '' })
                    handleFilterUpdate('minPrice', '100')
                    handleFilterUpdate('maxPrice', '')
                  }}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Over $100
                </button>
              </div>
            </div>
          </div>
        </FilterSection>

        {/* Brand Filter */}
        <FilterSection title="Brand" sectionKey="brand">
          <div className="space-y-2 max-h-48 overflow-y-auto">
            <label className="flex items-center">
              <input
                type="radio"
                name="brand"
                value=""
                checked={filters.brand === ''}
                onChange={(e) => handleFilterUpdate('brand', e.target.value)}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
              />
              <span className="ml-3 text-gray-700">All Brands</span>
            </label>
            {brands.map((brand) => (
              <label key={brand} className="flex items-center">
                <input
                  type="radio"
                  name="brand"
                  value={brand}
                  checked={filters.brand === brand}
                  onChange={(e) => handleFilterUpdate('brand', e.target.value)}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                />
                <span className="ml-3 text-gray-700">{brand}</span>
              </label>
            ))}
          </div>
        </FilterSection>

        {/* Rating Filter */}
        <FilterSection title="Customer Rating" sectionKey="rating">
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="radio"
                name="rating"
                value=""
                checked={filters.rating === ''}
                onChange={(e) => handleFilterUpdate('rating', e.target.value)}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
              />
              <span className="ml-3 text-gray-700">All Ratings</span>
            </label>
            {ratings.map((rating) => (
              <label key={rating} className="flex items-center">
                <input
                  type="radio"
                  name="rating"
                  value={rating}
                  checked={filters.rating === rating.toString()}
                  onChange={(e) => handleFilterUpdate('rating', e.target.value)}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                />
                <div className="ml-3 flex items-center">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <FiStar
                        key={i}
                        className={`w-4 h-4 ${
                          i < rating
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="ml-2 text-sm text-gray-600">& up</span>
                </div>
              </label>
            ))}
          </div>
        </FilterSection>

        {/* Features */}
        <FilterSection title="Features" sectionKey="features">
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={filters.featured}
                onChange={(e) => handleFilterUpdate('featured', e.target.checked)}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <span className="ml-3 text-gray-700">Featured Products</span>
            </label>
          </div>
        </FilterSection>
      </div>

      {/* Apply Button for Mobile */}
      {isMobile && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('closeFilters'))}
            className="w-full btn-primary"
          >
            Apply Filters
          </button>
        </div>
      )}
    </div>
  )
}

export default FilterSidebar