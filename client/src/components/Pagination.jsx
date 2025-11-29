import { FiChevronLeft, FiChevronRight } from 'react-icons/fi'

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  const getPageNumbers = () => {
    const pages = []
    const showPages = 5 // Number of page buttons to show
    const halfShow = Math.floor(showPages / 2)
    
    let startPage = Math.max(1, currentPage - halfShow)
    let endPage = Math.min(totalPages, startPage + showPages - 1)
    
    // Adjust start page if we're near the end
    if (endPage - startPage < showPages - 1) {
      startPage = Math.max(1, endPage - showPages + 1)
    }
    
    // Add first page if not included
    if (startPage > 1) {
      pages.push(1)
      if (startPage > 2) {
        pages.push('...')
      }
    }
    
    // Add visible pages
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i)
    }
    
    // Add last page if not included
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        pages.push('...')
      }
      pages.push(totalPages)
    }
    
    return pages
  }

  const pageNumbers = getPageNumbers()

  return (
    <div className="flex items-center justify-between">
      <div className="text-sm text-gray-700">
        Showing page <span className="font-medium">{currentPage}</span> of{' '}
        <span className="font-medium">{totalPages}</span>
      </div>
      
      <div className="flex items-center space-x-1">
        {/* Previous Button */}
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-l-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FiChevronLeft className="w-4 h-4" />
          <span className="ml-1 hidden sm:block">Previous</span>
        </button>
        
        {/* Page Numbers */}
        <div className="hidden sm:flex">
          {pageNumbers.map((page, index) => (
            <button
              key={index}
              onClick={() => typeof page === 'number' ? onPageChange(page) : null}
              disabled={page === '...'}
              className={`inline-flex items-center px-4 py-2 text-sm font-medium border-t border-b border-r border-gray-300 ${
                page === currentPage
                  ? 'bg-primary-600 text-white border-primary-600 hover:bg-primary-700'
                  : page === '...'
                  ? 'bg-white text-gray-700 cursor-default'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {page}
            </button>
          ))}
        </div>
        
        {/* Mobile Page Info */}
        <div className="sm:hidden px-4 py-2 text-sm font-medium text-gray-700 bg-white border-t border-b border-gray-300">
          {currentPage} / {totalPages}
        </div>
        
        {/* Next Button */}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-r-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="mr-1 hidden sm:block">Next</span>
          <FiChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

export default Pagination