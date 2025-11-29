import { Link } from 'react-router-dom'
import { FiArrowRight } from 'react-icons/fi'

const CategoryBanner = ({ category }) => {
  return (
    <Link
      to={`/products?category=${encodeURIComponent(category.name)}`}
      className="group relative overflow-hidden rounded-lg bg-white shadow-sm hover:shadow-lg transition-all duration-300"
    >
      {/* Image Container */}
      <div className="aspect-square overflow-hidden">
        <img
          src={category.image}
          alt={category.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        {/* Overlay */}
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-opacity duration-300" />
      </div>
      
      {/* Content */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black to-transparent p-4">
        <h3 className="text-white font-semibold text-lg mb-1 group-hover:text-primary-300 transition-colors">
          {category.name}
        </h3>
        <p className="text-gray-300 text-sm mb-2">
          {category.productCount} products
        </p>
        <div className="flex items-center text-primary-300 text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <span className="mr-1">Shop now</span>
          <FiArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform duration-300" />
        </div>
      </div>
    </Link>
  )
}

export default CategoryBanner