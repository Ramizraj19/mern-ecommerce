import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import {
  getSellerProduct,
  updateSellerProduct,
  clearSellerError,
  clearSellerSuccess,
  clearCurrentProduct,
  selectCurrentProduct,
  selectProductLoading,
  selectSellerLoading,
  selectSellerError,
  selectSellerSuccess
} from '../../redux/slices/sellerSlice'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import {
  PhotoIcon,
  XMarkIcon,
  PlusIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'

const EditProductSeller = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { id } = useParams()
  
  const product = useSelector(selectCurrentProduct)
  const productLoading = useSelector(selectProductLoading)
  const loading = useSelector(selectSellerLoading)
  const error = useSelector(selectSellerError)
  const success = useSelector(selectSellerSuccess)

  const [newImages, setNewImages] = useState([])
  const [previewImages, setPreviewImages] = useState([])
  const [existingImages, setExistingImages] = useState([])
  const [imagesToDelete, setImagesToDelete] = useState([])
  const [specifications, setSpecifications] = useState([{ name: '', value: '' }])
  const [features, setFeatures] = useState([''])
  const [tags, setTags] = useState([''])

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset
  } = useForm()

  const watchDiscountPrice = watch('discountPrice')
  const watchPrice = watch('price')

  // Load product data
  useEffect(() => {
    if (id) {
      dispatch(getSellerProduct(id))
    }
    
    return () => {
      dispatch(clearCurrentProduct())
    }
  }, [dispatch, id])

  // Populate form when product loads
  useEffect(() => {
    if (product) {
      // Set form values
      setValue('title', product.title)
      setValue('description', product.description)
      setValue('price', product.price)
      setValue('discountPrice', product.discountPrice || '')
      setValue('category', product.category)
      setValue('brand', product.brand || '')
      setValue('stock', product.stock)

      // Set existing images
      setExistingImages(product.images || [])
      
      // Set specifications
      setSpecifications(product.specifications?.length > 0 ? 
        product.specifications : [{ name: '', value: '' }])
      
      // Set features
      setFeatures(product.features?.length > 0 ? 
        product.features : [''])
      
      // Set tags
      setTags(product.tags?.length > 0 ? 
        product.tags : [''])
    }
  }, [product, setValue])

  // Redirect on success
  useEffect(() => {
    if (success) {
      navigate('/seller/products')
    }
  }, [success, navigate])

  // Clear messages after delay
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        dispatch(clearSellerError())
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [error, dispatch])

  const handleNewImageChange = (e) => {
    const files = Array.from(e.target.files)
    const totalImages = existingImages.length + newImages.length + files.length - imagesToDelete.length
    
    if (totalImages > 5) {
      alert('Maximum 5 images allowed')
      return
    }

    setNewImages(prev => [...prev, ...files])

    // Create preview URLs
    const newPreviews = files.map(file => URL.createObjectURL(file))
    setPreviewImages(prev => [...prev, ...newPreviews])
  }

  const removeNewImage = (index) => {
    // Revoke the preview URL to prevent memory leaks
    URL.revokeObjectURL(previewImages[index])
    
    setNewImages(prev => prev.filter((_, i) => i !== index))
    setPreviewImages(prev => prev.filter((_, i) => i !== index))
  }

  const removeExistingImage = (imageId) => {
    setImagesToDelete(prev => [...prev, imageId])
  }

  const restoreExistingImage = (imageId) => {
    setImagesToDelete(prev => prev.filter(id => id !== imageId))
  }

  const addSpecification = () => {
    setSpecifications(prev => [...prev, { name: '', value: '' }])
  }

  const removeSpecification = (index) => {
    setSpecifications(prev => prev.filter((_, i) => i !== index))
  }

  const updateSpecification = (index, field, value) => {
    setSpecifications(prev => 
      prev.map((spec, i) => 
        i === index ? { ...spec, [field]: value } : spec
      )
    )
  }

  const addFeature = () => {
    setFeatures(prev => [...prev, ''])
  }

  const removeFeature = (index) => {
    setFeatures(prev => prev.filter((_, i) => i !== index))
  }

  const updateFeature = (index, value) => {
    setFeatures(prev => 
      prev.map((feature, i) => i === index ? value : feature)
    )
  }

  const addTag = () => {
    setTags(prev => [...prev, ''])
  }

  const removeTag = (index) => {
    setTags(prev => prev.filter((_, i) => i !== index))
  }

  const updateTag = (index, value) => {
    setTags(prev => 
      prev.map((tag, i) => i === index ? value : tag)
    )
  }

  const onSubmit = async (data) => {
    try {
      const formData = new FormData()
      
      // Add basic fields
      Object.keys(data).forEach(key => {
        if (data[key] !== undefined && data[key] !== '') {
          formData.append(key, data[key])
        }
      })

      // Add new images
      newImages.forEach(image => {
        formData.append('images', image)
      })

      // Add images to delete
      if (imagesToDelete.length > 0) {
        formData.append('imagesToDelete', JSON.stringify(imagesToDelete))
      }

      // Add specifications (filter empty ones)
      const validSpecifications = specifications.filter(spec => spec.name && spec.value)
      formData.append('specifications', JSON.stringify(validSpecifications))

      // Add features (filter empty ones)
      const validFeatures = features.filter(feature => feature.trim())
      formData.append('features', JSON.stringify(validFeatures))

      // Add tags (filter empty ones)
      const validTags = tags.filter(tag => tag.trim())
      formData.append('tags', JSON.stringify(validTags))

      await dispatch(updateSellerProduct({ productId: id, productData: formData }))
    } catch (error) {
      console.error('Error updating product:', error)
    }
  }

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

  if (productLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <ExclamationTriangleIcon className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Product Not Found</h3>
          <p className="text-gray-600 mb-4">The product you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate('/seller/products')}
            className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
          >
            Back to Products
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <h1 className="text-3xl font-bold text-gray-900">Edit Product</h1>
            <p className="mt-2 text-gray-600">Update your product information</p>
            
            {/* Product Status */}
            {product && (
              <div className="mt-4 flex items-center space-x-4">
                <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                  product.isApproved ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {product.isApproved ? 'Approved' : 'Pending Approval'}
                </span>
                <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                  product.isActive ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {product.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Warning for re-approval */}
        {product?.isApproved && (
          <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-md p-4">
            <div className="flex">
              <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400 mr-2 mt-0.5" />
              <div>
                <h3 className="text-sm font-medium text-yellow-800">Re-approval Required</h3>
                <p className="text-sm text-yellow-700 mt-1">
                  Since this product is already approved, any changes will require re-approval before the updated product becomes visible to customers.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Basic Information */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-6">Basic Information</h2>
            
            <div className="grid grid-cols-1 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Product Title *
                </label>
                <input
                  type="text"
                  {...register('title', { 
                    required: 'Product title is required',
                    minLength: { value: 3, message: 'Title must be at least 3 characters' },
                    maxLength: { value: 200, message: 'Title cannot exceed 200 characters' }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Enter product title"
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  {...register('description', { 
                    required: 'Description is required',
                    minLength: { value: 10, message: 'Description must be at least 10 characters' },
                    maxLength: { value: 2000, message: 'Description cannot exceed 2000 characters' }
                  })}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Describe your product"
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category *
                  </label>
                  <select
                    {...register('category', { required: 'Category is required' })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="">Select Category</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                  {errors.category && (
                    <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Brand
                  </label>
                  <input
                    type="text"
                    {...register('brand', { 
                      maxLength: { value: 50, message: 'Brand cannot exceed 50 characters' }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Enter brand name"
                  />
                  {errors.brand && (
                    <p className="mt-1 text-sm text-red-600">{errors.brand.message}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Pricing & Inventory */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-6">Pricing & Inventory</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    {...register('price', { 
                      required: 'Price is required',
                      min: { value: 0.01, message: 'Price must be greater than 0' }
                    })}
                    className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="0.00"
                  />
                </div>
                {errors.price && (
                  <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Discount Price
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    {...register('discountPrice', {
                      validate: value => {
                        if (value && watchPrice && parseFloat(value) >= parseFloat(watchPrice)) {
                          return 'Discount price must be less than regular price'
                        }
                        return true
                      }
                    })}
                    className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="0.00"
                  />
                </div>
                {errors.discountPrice && (
                  <p className="mt-1 text-sm text-red-600">{errors.discountPrice.message}</p>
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
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="0"
                />
                {errors.stock && (
                  <p className="mt-1 text-sm text-red-600">{errors.stock.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-6">Product Images</h2>
            
            <div className="space-y-6">
              {/* Existing Images */}
              {existingImages.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-3">Current Images</h3>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    {existingImages.map((image, index) => (
                      <div key={image.public_id} className="relative">
                        <img
                          src={image.url}
                          alt={image.alt || `Product image ${index + 1}`}
                          className={`w-full h-24 object-cover rounded-lg border ${
                            imagesToDelete.includes(image.public_id) ? 'opacity-50' : ''
                          }`}
                        />
                        {imagesToDelete.includes(image.public_id) ? (
                          <button
                            type="button"
                            onClick={() => restoreExistingImage(image.public_id)}
                            className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full p-1 hover:bg-green-600"
                          >
                            <PlusIcon className="h-4 w-4" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => removeExistingImage(image.public_id)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                          >
                            <XMarkIcon className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Upload New Images */}
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-3">Add New Images</h3>
                <label className="block w-full border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors cursor-pointer">
                  <PhotoIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <span className="text-sm text-gray-600">
                    Click to upload additional images
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleNewImageChange}
                    className="hidden"
                  />
                </label>

                {previewImages.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 md:grid-cols-5 gap-4">
                    {previewImages.map((preview, index) => (
                      <div key={index} className="relative">
                        <img
                          src={preview}
                          alt={`New preview ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg border"
                        />
                        <button
                          type="button"
                          onClick={() => removeNewImage(index)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                        >
                          <XMarkIcon className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Specifications */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-medium text-gray-900">Specifications</h2>
              <button
                type="button"
                onClick={addSpecification}
                className="flex items-center px-3 py-2 text-sm bg-indigo-100 text-indigo-700 rounded-md hover:bg-indigo-200"
              >
                <PlusIcon className="h-4 w-4 mr-1" />
                Add Spec
              </button>
            </div>
            
            <div className="space-y-3">
              {specifications.map((spec, index) => (
                <div key={index} className="flex gap-3">
                  <input
                    type="text"
                    placeholder="Name (e.g., Color)"
                    value={spec.name}
                    onChange={(e) => updateSpecification(index, 'name', e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                  <input
                    type="text"
                    placeholder="Value (e.g., Red)"
                    value={spec.value}
                    onChange={(e) => updateSpecification(index, 'value', e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => removeSpecification(index)}
                    className="p-2 text-red-500 hover:text-red-700"
                  >
                    <XMarkIcon className="h-5 w-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Features */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-medium text-gray-900">Features</h2>
              <button
                type="button"
                onClick={addFeature}
                className="flex items-center px-3 py-2 text-sm bg-indigo-100 text-indigo-700 rounded-md hover:bg-indigo-200"
              >
                <PlusIcon className="h-4 w-4 mr-1" />
                Add Feature
              </button>
            </div>
            
            <div className="space-y-3">
              {features.map((feature, index) => (
                <div key={index} className="flex gap-3">
                  <input
                    type="text"
                    placeholder="Feature description"
                    value={feature}
                    onChange={(e) => updateFeature(index, e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => removeFeature(index)}
                    className="p-2 text-red-500 hover:text-red-700"
                  >
                    <XMarkIcon className="h-5 w-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-medium text-gray-900">Tags</h2>
              <button
                type="button"
                onClick={addTag}
                className="flex items-center px-3 py-2 text-sm bg-indigo-100 text-indigo-700 rounded-md hover:bg-indigo-200"
              >
                <PlusIcon className="h-4 w-4 mr-1" />
                Add Tag
              </button>
            </div>
            
            <div className="space-y-3">
              {tags.map((tag, index) => (
                <div key={index} className="flex gap-3">
                  <input
                    type="text"
                    placeholder="Tag (e.g., trending)"
                    value={tag}
                    onChange={(e) => updateTag(index, e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => removeTag(index)}
                    className="p-2 text-red-500 hover:text-red-700"
                  >
                    <XMarkIcon className="h-5 w-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/seller/products')}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {loading && <LoadingSpinner size="small" className="mr-2" />}
              Update Product
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditProductSeller