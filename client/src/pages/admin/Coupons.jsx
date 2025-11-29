import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  TicketIcon,
  CalendarIcon,
  PercentBadgeIcon,
  CurrencyDollarIcon,
  UserGroupIcon,
  ClipboardDocumentIcon,
  XMarkIcon,
  CheckCircleIcon,
  XCircleIcon,
  EyeIcon,
  ArrowDownTrayIcon
} from '@heroicons/react/24/outline'
import axios from 'axios'
import toast from 'react-hot-toast'

const Coupons = () => {
  const [coupons, setCoupons] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [sortBy, setSortBy] = useState('createdAt')
  const [sortOrder, setSortOrder] = useState('desc')
  const [currentPage, setCurrentPage] = useState(1)
  const [showCouponModal, setShowCouponModal] = useState(false)
  const [selectedCoupon, setSelectedCoupon] = useState(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [couponToDelete, setCouponToDelete] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  
  const [formData, setFormData] = useState({
    code: '',
    type: 'percentage',
    value: '',
    minimumAmount: '',
    maximumDiscount: '',
    description: '',
    expiresAt: '',
    usageLimit: '',
    usageCount: 0,
    isActive: true,
    applicableProducts: [],
    applicableCategories: []
  })
  
  const itemsPerPage = 12

  // Sample data - replace with API calls
  useEffect(() => {
    fetchCoupons()
  }, [])

  const fetchCoupons = async () => {
    try {
      setIsLoading(true)
      // const response = await axios.get('/api/admin/coupons')
      // setCoupons(response.data.coupons)
      
      // Sample data for demonstration
      const sampleCoupons = [
        {
          _id: '1',
          code: 'WELCOME10',
          type: 'percentage',
          value: 10,
          minimumAmount: 50,
          maximumDiscount: 25,
          description: 'Welcome discount for new customers',
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          usageLimit: 1000,
          usageCount: 156,
          isActive: true,
          createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000)
        },
        {
          _id: '2',
          code: 'SAVE20',
          type: 'fixed',
          value: 20,
          minimumAmount: 100,
          description: 'Fixed $20 off on orders over $100',
          expiresAt: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
          usageLimit: 500,
          usageCount: 89,
          isActive: true,
          createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
        },
        {
          _id: '3',
          code: 'SUMMER25',
          type: 'percentage',
          value: 25,
          minimumAmount: 200,
          maximumDiscount: 50,
          description: 'Summer sale - 25% off',
          expiresAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // Expired
          usageLimit: 200,
          usageCount: 200, // Fully used
          isActive: false,
          createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000)
        },
        {
          _id: '4',
          code: 'FREESHIP',
          type: 'free_shipping',
          value: 0,
          minimumAmount: 0,
          description: 'Free shipping on all orders',
          expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
          usageLimit: null, // Unlimited
          usageCount: 423,
          isActive: true,
          createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000)
        }
      ]
      
      setCoupons(sampleCoupons)
    } catch (error) {
      toast.error('Failed to load coupons')
    } finally {
      setIsLoading(false)
    }
  }

  const couponTypes = [
    { value: 'percentage', label: 'Percentage' },
    { value: 'fixed', label: 'Fixed Amount' },
    { value: 'free_shipping', label: 'Free Shipping' }
  ]

  const getCouponStatus = (coupon) => {
    if (!coupon.isActive) return 'inactive'
    if (new Date(coupon.expiresAt) < new Date()) return 'expired'
    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) return 'exhausted'
    return 'active'
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'inactive':
        return 'bg-gray-100 text-gray-800'
      case 'expired':
        return 'bg-red-100 text-red-800'
      case 'exhausted':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  // Filter and search coupons
  const filteredCoupons = coupons.filter((coupon) => {
    const matchesSearch = coupon.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         coupon.description.toLowerCase().includes(searchTerm.toLowerCase())
    
    const status = getCouponStatus(coupon)
    const matchesStatus = !statusFilter || status === statusFilter
    const matchesType = !typeFilter || coupon.type === typeFilter
    
    return matchesSearch && matchesStatus && matchesType
  })

  // Sort coupons
  const sortedCoupons = [...filteredCoupons].sort((a, b) => {
    let valueA = a[sortBy]
    let valueB = b[sortBy]
    
    if (sortBy === 'createdAt' || sortBy === 'expiresAt') {
      valueA = new Date(valueA)
      valueB = new Date(valueB)
    }
    
    if (sortOrder === 'asc') {
      return valueA > valueB ? 1 : -1
    } else {
      return valueA < valueB ? 1 : -1
    }
  })

  // Pagination
  const totalPages = Math.ceil(sortedCoupons.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const currentCoupons = sortedCoupons.slice(startIndex, startIndex + itemsPerPage)

  const resetForm = () => {
    setFormData({
      code: '',
      type: 'percentage',
      value: '',
      minimumAmount: '',
      maximumDiscount: '',
      description: '',
      expiresAt: '',
      usageLimit: '',
      usageCount: 0,
      isActive: true,
      applicableProducts: [],
      applicableCategories: []
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (isEditing) {
        // await axios.put(`/api/admin/coupons/${selectedCoupon._id}`, formData)
        setCoupons(prev => prev.map(coupon => 
          coupon._id === selectedCoupon._id 
            ? { ...coupon, ...formData }
            : coupon
        ))
        toast.success('Coupon updated successfully')
      } else {
        // const response = await axios.post('/api/admin/coupons', formData)
        const newCoupon = {
          ...formData,
          _id: Date.now().toString(),
          usageCount: 0,
          createdAt: new Date()
        }
        setCoupons(prev => [newCoupon, ...prev])
        toast.success('Coupon created successfully')
      }
      
      setShowCouponModal(false)
      resetForm()
      setIsEditing(false)
      setSelectedCoupon(null)
    } catch (error) {
      toast.error(isEditing ? 'Failed to update coupon' : 'Failed to create coupon')
    }
  }

  const handleEdit = (coupon) => {
    setSelectedCoupon(coupon)
    setFormData({
      code: coupon.code,
      type: coupon.type,
      value: coupon.value.toString(),
      minimumAmount: coupon.minimumAmount?.toString() || '',
      maximumDiscount: coupon.maximumDiscount?.toString() || '',
      description: coupon.description,
      expiresAt: new Date(coupon.expiresAt).toISOString().split('T')[0],
      usageLimit: coupon.usageLimit?.toString() || '',
      usageCount: coupon.usageCount,
      isActive: coupon.isActive,
      applicableProducts: coupon.applicableProducts || [],
      applicableCategories: coupon.applicableCategories || []
    })
    setIsEditing(true)
    setShowCouponModal(true)
  }

  const handleDelete = async (couponId) => {
    try {
      // await axios.delete(`/api/admin/coupons/${couponId}`)
      setCoupons(prev => prev.filter(coupon => coupon._id !== couponId))
      toast.success('Coupon deleted successfully')
      setShowDeleteModal(false)
      setCouponToDelete(null)
    } catch (error) {
      toast.error('Failed to delete coupon')
    }
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    toast.success('Coupon code copied to clipboard')
  }

  const exportCoupons = () => {
    const csvData = filteredCoupons.map(coupon => ({
      Code: coupon.code,
      Type: coupon.type,
      Value: coupon.value,
      'Min Amount': coupon.minimumAmount || 0,
      'Usage Count': coupon.usageCount,
      'Usage Limit': coupon.usageLimit || 'Unlimited',
      Status: getCouponStatus(coupon),
      'Expires At': new Date(coupon.expiresAt).toLocaleDateString(),
      'Created At': new Date(coupon.createdAt).toLocaleDateString()
    }))

    const csvString = [
      Object.keys(csvData[0]).join(','),
      ...csvData.map(row => Object.values(row).join(','))
    ].join('\n')

    const blob = new Blob([csvString], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `coupons-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const calculateStats = () => {
    return {
      total: coupons.length,
      active: coupons.filter(c => getCouponStatus(c) === 'active').length,
      expired: coupons.filter(c => getCouponStatus(c) === 'expired').length,
      totalUsage: coupons.reduce((sum, c) => sum + c.usageCount, 0)
    }
  }

  const stats = calculateStats()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Manage Coupons</h1>
            <p className="text-gray-600">Create and manage discount coupons</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={exportCoupons}
              className="flex items-center px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <ArrowDownTrayIcon className="h-4 w-4 mr-2" />
              Export
            </button>
            <button
              onClick={() => {
                resetForm()
                setIsEditing(false)
                setSelectedCoupon(null)
                setShowCouponModal(true)
              }}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              Create Coupon
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <TicketIcon className="h-8 w-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Coupons</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <CheckCircleIcon className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Active</p>
              <p className="text-2xl font-bold text-gray-900">{stats.active}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <XCircleIcon className="h-8 w-8 text-red-600" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Expired</p>
              <p className="text-2xl font-bold text-gray-900">{stats.expired}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <UserGroupIcon className="h-8 w-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Usage</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalUsage}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search coupons..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="expired">Expired</option>
            <option value="exhausted">Exhausted</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">All Types</option>
            {couponTypes.map(type => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </select>

          <select
            value={`${sortBy}-${sortOrder}`}
            onChange={(e) => {
              const [field, order] = e.target.value.split('-')
              setSortBy(field)
              setSortOrder(order)
            }}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="createdAt-desc">Newest First</option>
            <option value="createdAt-asc">Oldest First</option>
            <option value="expiresAt-asc">Expiring Soon</option>
            <option value="usageCount-desc">Most Used</option>
            <option value="code-asc">Code A-Z</option>
          </select>

          <div className="text-sm text-gray-600 flex items-center">
            Showing {filteredCoupons.length} coupons
          </div>
        </div>
      </div>

      {/* Coupons Grid */}
      <div className="bg-white rounded-lg shadow-sm">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : currentCoupons.length === 0 ? (
          <div className="text-center py-12">
            <TicketIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No coupons found</h3>
            <p className="text-gray-500 mb-4">No coupons match your current filters.</p>
            <button
              onClick={() => {
                resetForm()
                setIsEditing(false)
                setSelectedCoupon(null)
                setShowCouponModal(true)
              }}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              Create Your First Coupon
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
              {currentCoupons.map((coupon) => {
                const status = getCouponStatus(coupon)
                return (
                  <div key={coupon._id} className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-gray-200 p-6 relative">
                    {/* Status Badge */}
                    <div className="absolute top-4 right-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(status)}`}>
                        {status}
                      </span>
                    </div>

                    {/* Coupon Header */}
                    <div className="mb-4">
                      <div className="flex items-center mb-2">
                        <TicketIcon className="h-6 w-6 text-blue-600 mr-2" />
                        <h3 className="text-lg font-bold text-gray-900">{coupon.code}</h3>
                        <button
                          onClick={() => copyToClipboard(coupon.code)}
                          className="ml-2 text-gray-400 hover:text-gray-600"
                          title="Copy code"
                        >
                          <ClipboardDocumentIcon className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-sm text-gray-600">{coupon.description}</p>
                    </div>

                    {/* Coupon Details */}
                    <div className="space-y-3 mb-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Discount:</span>
                        <span className="font-medium">
                          {coupon.type === 'percentage' && `${coupon.value}%`}
                          {coupon.type === 'fixed' && `$${coupon.value}`}
                          {coupon.type === 'free_shipping' && 'Free Shipping'}
                        </span>
                      </div>
                      
                      {coupon.minimumAmount > 0 && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Min Order:</span>
                          <span className="font-medium">${coupon.minimumAmount}</span>
                        </div>
                      )}

                      {coupon.maximumDiscount && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Max Discount:</span>
                          <span className="font-medium">${coupon.maximumDiscount}</span>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Usage:</span>
                        <span className="font-medium">
                          {coupon.usageCount}{coupon.usageLimit ? `/${coupon.usageLimit}` : ''}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Expires:</span>
                        <span className="font-medium">
                          {new Date(coupon.expiresAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {/* Usage Progress */}
                    {coupon.usageLimit && (
                      <div className="mb-4">
                        <div className="flex justify-between text-sm text-gray-600 mb-1">
                          <span>Usage Progress</span>
                          <span>{Math.round((coupon.usageCount / coupon.usageLimit) * 100)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{width: `${Math.min((coupon.usageCount / coupon.usageLimit) * 100, 100)}%`}}
                          ></div>
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(coupon)}
                        className="flex-1 flex items-center justify-center px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                      >
                        <PencilIcon className="h-4 w-4 mr-1" />
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          setCouponToDelete(coupon)
                          setShowDeleteModal(true)
                        }}
                        className="flex items-center justify-center px-3 py-2 text-sm text-red-600 bg-white border border-red-300 rounded-lg hover:bg-red-50"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Pagination */}
            <div className="bg-white px-6 py-4 border-t border-gray-200 flex items-center justify-between">
              <div className="flex items-center text-sm text-gray-700">
                <span>
                  Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredCoupons.length)} of {filteredCoupons.length} coupons
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const page = i + Math.max(1, currentPage - 2)
                  if (page <= totalPages) {
                    return (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`px-3 py-1 text-sm rounded-md ${
                          currentPage === page
                            ? 'bg-blue-600 text-white'
                            : 'bg-white border border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        {page}
                      </button>
                    )
                  }
                  return null
                })}
                
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Create/Edit Coupon Modal */}
      {showCouponModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">
                  {isEditing ? 'Edit Coupon' : 'Create New Coupon'}
                </h3>
                <button
                  onClick={() => setShowCouponModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Coupon Code *
                  </label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g. SAVE20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Discount Type *
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value})}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    {couponTypes.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {formData.type === 'percentage' ? 'Percentage (%)' : formData.type === 'fixed' ? 'Amount ($)' : 'Value'}
                  </label>
                  <input
                    type="number"
                    value={formData.value}
                    onChange={(e) => setFormData({...formData, value: e.target.value})}
                    required={formData.type !== 'free_shipping'}
                    min="0"
                    max={formData.type === 'percentage' ? '100' : undefined}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder={formData.type === 'percentage' ? '10' : '20'}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum Order Amount ($)
                  </label>
                  <input
                    type="number"
                    value={formData.minimumAmount}
                    onChange={(e) => setFormData({...formData, minimumAmount: e.target.value})}
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="50"
                  />
                </div>
              </div>

              {formData.type === 'percentage' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Maximum Discount Amount ($)
                  </label>
                  <input
                    type="number"
                    value={formData.maximumDiscount}
                    onChange={(e) => setFormData({...formData, maximumDiscount: e.target.value})}
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="25"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  required
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Describe what this coupon offers..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Expiry Date *
                  </label>
                  <input
                    type="date"
                    value={formData.expiresAt}
                    onChange={(e) => setFormData({...formData, expiresAt: e.target.value})}
                    required
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Usage Limit
                  </label>
                  <input
                    type="number"
                    value={formData.usageLimit}
                    onChange={(e) => setFormData({...formData, usageLimit: e.target.value})}
                    min="1"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Leave empty for unlimited"
                  />
                </div>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({...formData, isActive: e.target.checked})}
                  className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                />
                <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">
                  Active (coupon can be used)
                </label>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowCouponModal(false)}
                  className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  {isEditing ? 'Update Coupon' : 'Create Coupon'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && couponToDelete && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center mb-4">
              <XCircleIcon className="h-8 w-8 text-red-600 mr-3" />
              <h3 className="text-lg font-medium text-gray-900">Delete Coupon</h3>
            </div>
            <p className="text-gray-500 mb-6">
              Are you sure you want to delete the coupon "{couponToDelete.code}"? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false)
                  setCouponToDelete(null)
                }}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(couponToDelete._id)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Coupons