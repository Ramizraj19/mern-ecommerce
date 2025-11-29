import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { FiUpload, FiX, FiSave, FiArrowLeft, FiLoader } from 'react-icons/fi'
import { updateProduct, getProductById, clearError } from '../../redux/slices/productSlice'

const EditProduct = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { currentProduct, isLoading, error } = useSelector((state) => state.products)

  const [images, setImages] = useState([])
  const [imagePreviews, setImagePreviews] = useState([])
  const [existingImages, setExistingImages] = useState([])
  const [specifications, setSpecifications] = useState([{ name: '', value: '' }])
  const [loading, setLoading] = useState(true)

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset
  } = useForm()

  const categories = [
    'Electronics', 'Clothing', 'Home & Garden', 'Sports & Outdoors',
    'Books', 'Beauty & Personal Care', 'Toys & Games', 'Food & Beverages',
    'Automotive', 'Health & Wellness', 'Other'
  ]

  useEffect(() => {
    if (id) {
      dispatch(getProductById(id))
    }
  }, [id, dispatch])

  useEffect(() => {
    if (currentProduct && currentProduct._id === id) {
      // Populate form with existing product data
      reset({
        title: currentProduct.title,
        brand: currentProduct.brand,
        category: currentProduct.category,
        description: currentProduct.description,
        price: currentProduct.price,
        discountPrice: currentProduct.discountPrice || '',
        stock: currentProduct.stock,
        tags: currentProduct.tags?.join(', ') || '',
        features: currentProduct.features?.join(', ') || '',
        isFeatured: currentProduct.isFeatured
      })

      // Set existing images
      setExistingImages(currentProduct.images || [])
      
      // Set specifications
      if (currentProduct.specifications && currentProduct.specifications.length > 0) {
        setSpecifications(currentProduct.specifications)
      }
      
      setLoading(false)
    }
  }, [currentProduct, id, reset])

  useEffect(() => {
    if (error) {
      toast.error(error)
      dispatch(clearError())
    }
  }, [error, dispatch])

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files)
    const totalImages = files.length + images.length + existingImages.length
    
    if (totalImages > 10) {
      toast.error('Maximum 10 images allowed')
      return
    }

    setImages([...images, ...files])

    // Create previews for new images
    const previews = files.map(file => URL.createObjectURL(file))
    setImagePreviews([...imagePreviews, ...previews])
  }

  const removeNewImage = (index) => {
    const newImages = images.filter((_, i) => i !== index)
    const newPreviews = imagePreviews.filter((_, i) => i !== index)
    
    // Revoke object URL to prevent memory leaks
    URL.revokeObjectURL(imagePreviews[index])
    
    setImages(newImages)
    setImagePreviews(newPreviews)
  }

  const removeExistingImage = (index) => {
    setExistingImages(existingImages.filter((_, i) => i !== index))
  }

  const addSpecification = () => {
    setSpecifications([...specifications, { name: '', value: '' }])
  }

  const removeSpecification = (index) => {
    if (specifications.length > 1) {
      setSpecifications(specifications.filter((_, i) => i !== index))
    }
  }

  const updateSpecification = (index, field, value) => {
    const updated = specifications.map((spec, i) => 
      i === index ? { ...spec, [field]: value } : spec
    )
    setSpecifications(updated)
  }

  const onSubmit = async (data) => {
    const totalImages = images.length + existingImages.length
    
    if (totalImages === 0) {
      toast.error('Please upload at least one product image')
      return
    }

    try {
      const formData = new FormData()
      
      // Add basic product data
      Object.keys(data).forEach(key => {
        if (data[key] !== undefined && data[key] !== '') {
          formData.append(key, data[key])
        }
      })

      // Add new images
      images.forEach((image) => {
        formData.append('images', image)
      })

      // Add existing images that should be kept
      if (existingImages.length > 0) {
        formData.append('existingImages', JSON.stringify(existingImages))
      }

      // Add specifications (filter out empty ones)
      const validSpecs = specifications.filter(spec => spec.name && spec.value)
      if (validSpecs.length > 0) {
        formData.append('specifications', JSON.stringify(validSpecs))
      }

      await dispatch(updateProduct({ id, productData: formData })).unwrap()
      toast.success('Product updated successfully!')
      navigate('/admin/products')
    } catch (error) {
      toast.error('Failed to update product')
    }
  }

  if (loading) {
    return (
      <div className="container-custom py-8">
        <div className="flex items-center justify-center min-h-96">
          <div className="flex items-center space-x-2">
            <FiLoader className="w-6 h-6 animate-spin text-primary-600" />
            <span className="text-gray-600">Loading product...</span>
          </div>
        </div>
      </div>
    )
  }

  if (!currentProduct) {
    return (
      <div className="container-custom py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Product Not Found</h1>
          <p className="text-gray-600 mb-6">The product you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate('/admin/products')}
            className="btn-primary"
          >
            Back to Products
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="container-custom py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/admin/products')}
            className="btn-secondary flex items-center space-x-2"
          >
            <FiArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Edit Product</h1>
            <p className="text-gray-600">Update product information</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="max-w-4xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Product Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <div className="card p-6">
              <h2 className="text-lg font-semibold mb-4">Basic Information</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Product Title *
                  </label>
                  <input
                    type="text"
                    {...register('title', {
                      required: 'Product title is required',
                      minLength: { value: 3, message: 'Title must be at least 3 characters' }
                    })}
                    className={`input-field ${errors.title ? 'border-red-500' : ''}`}
                    placeholder="Enter product title"
                  />
                  {errors.title && (
                    <p className="text-red-600 text-sm mt-1">{errors.title.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Brand *
                  </label>
                  <input
                    type="text"
                    {...register('brand', { required: 'Brand is required' })}
                    className={`input-field ${errors.brand ? 'border-red-500' : ''}`}
                    placeholder="Enter brand name"
                  />
                  {errors.brand && (
                    <p className="text-red-600 text-sm mt-1">{errors.brand.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category *
                  </label>
                  <select
                    {...register('category', { required: 'Category is required' })}
                    className={`input-field ${errors.category ? 'border-red-500' : ''}`}
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                  {errors.category && (
                    <p className="text-red-600 text-sm mt-1">{errors.category.message}</p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    {...register('description', {
                      required: 'Description is required',
                      minLength: { value: 10, message: 'Description must be at least 10 characters' }
                    })}
                    rows={4}
                    className={`input-field ${errors.description ? 'border-red-500' : ''}`}
                    placeholder="Enter detailed product description"
                  />
                  {errors.description && (
                    <p className="text-red-600 text-sm mt-1">{errors.description.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Pricing & Inventory */}
            <div className="card p-6">
              <h2 className="text-lg font-semibold mb-4">Pricing & Inventory</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price * ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    {...register('price', {
                      required: 'Price is required',
                      min: { value: 0.01, message: 'Price must be greater than 0' }
                    })}
                    className={`input-field ${errors.price ? 'border-red-500' : ''}`}
                    placeholder="0.00"
                  />
                  {errors.price && (
                    <p className="text-red-600 text-sm mt-1">{errors.price.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Discount Price ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    {...register('discountPrice', {
                      validate: value => {
                        const price = watch('price')
                        return !value || parseFloat(value) < parseFloat(price) || 'Discount price must be less than regular price'
                      }
                    })}
                    className={`input-field ${errors.discountPrice ? 'border-red-500' : ''}`}
                    placeholder="0.00"
                  />
                  {errors.discountPrice && (
                    <p className="text-red-600 text-sm mt-1">{errors.discountPrice.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    min="0"
                    {...register('stock', {
                      required: 'Stock quantity is required',
                      min: { value: 0, message: 'Stock cannot be negative' }
                    })}
                    className={`input-field ${errors.stock ? 'border-red-500' : ''}`}
                    placeholder="0"
                  />
                  {errors.stock && (
                    <p className="text-red-600 text-sm mt-1">{errors.stock.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Additional Details */}
            <div className="card p-6">
              <h2 className="text-lg font-semibold mb-4">Additional Details</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    {...register('tags')}
                    className="input-field"
                    placeholder="tag1, tag2, tag3"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Features (comma separated)
                  </label>
                  <textarea
                    {...register('features')}
                    rows={3}
                    className="input-field"
                    placeholder="Feature 1, Feature 2, Feature 3"
                  />
                </div>

                {/* Specifications */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Specifications
                    </label>
                    <button
                      type="button"
                      onClick={addSpecification}
                      className="text-sm text-primary-600 hover:text-primary-800"
                    >
                      + Add Specification
                    </button>
                  </div>
                  
                  <div className="space-y-2">
                    {specifications.map((spec, index) => (
                      <div key={index} className="flex space-x-2">
                        <input
                          type="text"
                          value={spec.name}
                          onChange={(e) => updateSpecification(index, 'name', e.target.value)}
                          placeholder="Specification name"
                          className="input-field flex-1"
                        />
                        <input
                          type="text"
                          value={spec.value}
                          onChange={(e) => updateSpecification(index, 'value', e.target.value)}
                          placeholder="Value"
                          className="input-field flex-1"
                        />
                        {specifications.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeSpecification(index)}
                            className="p-2 text-red-600 hover:text-red-800"
                          >
                            <FiX className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Product Images */}
            <div className="card p-6">
              <h2 className="text-lg font-semibold mb-4">Product Images</h2>
              
              <div className="space-y-4">
                {/* Existing Images */}
                {existingImages.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Current Images</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {existingImages.map((image, index) => (
                        <div key={`existing-${index}`} className="relative">
                          <img
                            src={image.url}
                            alt={`Existing ${index + 1}`}
                            className="w-full h-24 object-cover rounded"
                          />
                          <button
                            type="button"
                            onClick={() => removeExistingImage(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                          >
                            <FiX className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* New Images Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Add New Images (Max {10 - existingImages.length - images.length} more)
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <FiUpload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600 mb-2">
                      Drag and drop images here, or click to browse
                    </p>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                      id="images"
                      disabled={existingImages.length + images.length >= 10}
                    />
                    <label
                      htmlFor="images"
                      className={`btn-secondary cursor-pointer inline-block ${
                        existingImages.length + images.length >= 10 
                          ? 'opacity-50 cursor-not-allowed' 
                          : ''
                      }`}
                    >
                      Choose Images
                    </label>
                  </div>
                </div>

                {/* New Image Previews */}
                {imagePreviews.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">New Images</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {imagePreviews.map((preview, index) => (
                        <div key={`new-${index}`} className="relative">
                          <img
                            src={preview}
                            alt={`New ${index + 1}`}
                            className="w-full h-24 object-cover rounded"
                          />
                          <button
                            type="button"
                            onClick={() => removeNewImage(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                          >
                            <FiX className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Product Settings */}
            <div className="card p-6">
              <h2 className="text-lg font-semibold mb-4">Product Settings</h2>
              
              <div className="space-y-4">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    {...register('isFeatured')}
                    id="featured"
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <label htmlFor="featured" className="ml-2 text-sm text-gray-700">
                    Featured Product
                  </label>
                </div>
              </div>
            </div>

            {/* Update Button */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full btn-primary flex items-center justify-center space-x-2 ${
                isLoading ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <FiSave className="w-4 h-4" />
              <span>{isLoading ? 'Updating...' : 'Update Product'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}

export default EditProduct