import User from '../models/User.js'
import Product from '../models/Product.js'
import Order from '../models/Order.js'
import asyncHandler from '../middleware/asyncHandler.js'

// @desc    Get admin dashboard data
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardData = asyncHandler(async (req, res) => {
  const { range = '30' } = req.query
  const days = parseInt(range)
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)

  try {
    // Get basic stats
    const [totalProducts, totalUsers, orders] = await Promise.all([
      Product.countDocuments(),
      User.countDocuments({ role: 'user' }),
      Order.find({ createdAt: { $gte: startDate } })
    ])

    // Calculate order stats
    const totalOrders = orders.length
    const pendingOrders = orders.filter(order => order.status === 'pending').length
    const completedOrders = orders.filter(order => order.status === 'delivered').length
    const totalRevenue = orders.reduce((sum, order) => sum + order.pricing.total, 0)

    // Get low stock products
    const lowStockProducts = await Product.find({ stock: { $lte: 10 } })
      .select('title category stock images')
      .limit(10)

    // Generate sales chart data
    const salesChart = await generateSalesChart(days)
    const categoryChart = await generateCategoryChart()

    // Get recent orders
    const recentOrders = await Order.find()
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .limit(10)

    res.json({
      success: true,
      data: {
        stats: {
          totalRevenue,
          totalOrders,
          totalProducts,
          totalUsers,
          pendingOrders,
          completedOrders,
          lowStockProducts: lowStockProducts.length,
          totalRefunds: orders.filter(order => order.status === 'refunded').length
        },
        charts: {
          salesChart,
          categoryChart
        },
        recentOrders,
        lowStockProducts
      }
    })
  } catch (error) {
    res.status(500)
    throw new Error('Failed to fetch dashboard data')
  }
})

// @desc    Get all orders for admin
// @route   GET /api/admin/orders
// @access  Private/Admin
const getAllOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 15, status, search } = req.query
  
  let query = {}
  
  if (status) {
    query.status = status
  }
  
  if (search) {
    query.$or = [
      { orderNumber: { $regex: search, $options: 'i' } },
      { 'user.name': { $regex: search, $options: 'i' } },
      { 'user.email': { $regex: search, $options: 'i' } }
    ]
  }

  const orders = await Order.find(query)
    .populate('user', 'name email')
    .populate('items.product', 'title images')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .exec()

  const count = await Order.countDocuments(query)

  res.json({
    success: true,
    orders,
    totalPages: Math.ceil(count / limit),
    currentPage: page,
    total: count
  })
})

// @desc    Update order status
// @route   PUT /api/admin/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, trackingNumber } = req.body
  
  const order = await Order.findById(req.params.id)
  
  if (!order) {
    res.status(404)
    throw new Error('Order not found')
  }

  order.status = status
  
  if (trackingNumber) {
    order.shipping.trackingNumber = trackingNumber
  }
  
  order.updatedAt = Date.now()
  
  await order.save()
  
  res.json({
    success: true,
    message: 'Order status updated successfully',
    order
  })
})

// @desc    Process refund
// @route   POST /api/admin/orders/:id/refund
// @access  Private/Admin
const processRefund = asyncHandler(async (req, res) => {
  const { reason } = req.body
  
  const order = await Order.findById(req.params.id)
  
  if (!order) {
    res.status(404)
    throw new Error('Order not found')
  }

  if (order.payment.status !== 'completed') {
    res.status(400)
    throw new Error('Cannot refund order that is not paid')
  }

  order.status = 'refunded'
  order.refund = {
    reason,
    processedAt: Date.now(),
    amount: order.pricing.total
  }
  
  await order.save()
  
  res.json({
    success: true,
    message: 'Refund processed successfully',
    order
  })
})

// @desc    Get all customers for admin
// @route   GET /api/admin/customers
// @access  Private/Admin
const getAllCustomers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 15, search, segment } = req.query
  
  let query = { role: 'user' }
  
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } }
    ]
  }

  const customers = await User.find(query)
    .select('-password')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .exec()

  // Get order statistics for each customer
  const customersWithStats = await Promise.all(
    customers.map(async (customer) => {
      const orders = await Order.find({ user: customer._id })
      const totalSpent = orders.reduce((sum, order) => sum + order.pricing.total, 0)
      const orderCount = orders.length
      const averageOrderValue = orderCount > 0 ? totalSpent / orderCount : 0
      const lastOrderDate = orders.length > 0 ? orders[0].createdAt : null

      return {
        ...customer.toObject(),
        totalSpent,
        orderCount,
        averageOrderValue,
        lastOrderDate,
        orders: orders.slice(0, 5) // Include recent orders
      }
    })
  )

  const count = await User.countDocuments(query)

  res.json({
    success: true,
    customers: customersWithStats,
    totalPages: Math.ceil(count / limit),
    currentPage: page,
    total: count
  })
})

// @desc    Get reports data
// @route   GET /api/admin/reports
// @access  Private/Admin
const getReportsData = asyncHandler(async (req, res) => {
  const { range = '30' } = req.query
  const days = parseInt(range)
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)

  try {
    const [users, products, orders] = await Promise.all([
      User.find({ role: 'user', createdAt: { $gte: startDate } }),
      Product.find(),
      Order.find({ createdAt: { $gte: startDate } }).populate('items.product', 'title category')
    ])

    // Calculate overview stats
    const totalRevenue = orders.reduce((sum, order) => sum + order.pricing.total, 0)
    const totalOrders = orders.length
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0
    const totalCustomers = await User.countDocuments({ role: 'user' })
    const newCustomers = users.length
    const returningCustomers = orders.filter(order => 
      orders.filter(o => o.user.toString() === order.user.toString()).length > 1
    ).length

    // Generate chart data
    const salesChart = await generateSalesChart(days)
    const ordersChart = await generateOrdersChart(days)
    
    // Top products analysis
    const productSales = {}
    orders.forEach(order => {
      order.items.forEach(item => {
        const productId = item.product._id.toString()
        if (!productSales[productId]) {
          productSales[productId] = {
            name: item.product.title,
            sales: 0,
            revenue: 0
          }
        }
        productSales[productId].sales += item.quantity
        productSales[productId].revenue += item.quantity * item.price
      })
    })
    
    const topProducts = Object.values(productSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)

    // Top categories analysis
    const categorySales = {}
    orders.forEach(order => {
      order.items.forEach(item => {
        const category = item.product.category
        if (!categorySales[category]) {
          categorySales[category] = {
            name: category,
            sales: 0,
            revenue: 0
          }
        }
        categorySales[category].sales += item.quantity
        categorySales[category].revenue += item.quantity * item.price
      })
    })
    
    const topCategories = Object.values(categorySales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)

    res.json({
      success: true,
      overview: {
        totalRevenue,
        totalOrders,
        averageOrderValue,
        totalCustomers,
        newCustomers,
        returningCustomers,
        conversionRate: 3.4, // This would be calculated from analytics data
        refundRate: 2.1
      },
      salesChart,
      ordersChart,
      topProducts,
      topCategories,
      customerAnalytics: {
        demographics: {
          labels: ['18-24', '25-34', '35-44', '45-54', '55+'],
          data: [15, 35, 25, 15, 10] // This would be calculated from user data
        },
        acquisition: {
          labels: ['Organic Search', 'Social Media', 'Email', 'Direct', 'Referrals'],
          data: [40, 25, 15, 12, 8] // This would come from analytics
        }
      },
      revenueBreakdown: {
        labels: ['Product Sales', 'Shipping', 'Tax', 'Other'],
        data: [85, 8, 5, 2]
      },
      performanceMetrics: {
        pageViews: 25678,
        sessionDuration: 4.2,
        bounceRate: 32.5,
        cartAbandonmentRate: 68.4
      }
    })
  } catch (error) {
    res.status(500)
    throw new Error('Failed to fetch reports data')
  }
})

// Helper functions
const generateSalesChart = async (days) => {
  const labels = []
  const data = []
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    
    const startOfDay = new Date(date.setHours(0, 0, 0, 0))
    const endOfDay = new Date(date.setHours(23, 59, 59, 999))
    
    const dayOrders = await Order.find({
      createdAt: { $gte: startOfDay, $lte: endOfDay }
    })
    
    const dayRevenue = dayOrders.reduce((sum, order) => sum + order.pricing.total, 0)
    
    labels.push(startOfDay.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }))
    data.push(dayRevenue)
  }
  
  return { labels, data }
}

const generateOrdersChart = async (days) => {
  const labels = []
  const data = []
  
  const weeksCount = Math.ceil(days / 7)
  
  for (let i = weeksCount - 1; i >= 0; i--) {
    const endDate = new Date()
    endDate.setDate(endDate.getDate() - (i * 7))
    
    const startDate = new Date(endDate)
    startDate.setDate(startDate.getDate() - 6)
    
    const weekOrders = await Order.find({
      createdAt: { $gte: startDate, $lte: endDate }
    })
    
    labels.push(`Week ${weeksCount - i}`)
    data.push(weekOrders.length)
  }
  
  return { labels, data }
}

const generateCategoryChart = async () => {
  const products = await Product.find()
  const categoryCount = {}
  
  products.forEach(product => {
    categoryCount[product.category] = (categoryCount[product.category] || 0) + 1
  })
  
  const labels = Object.keys(categoryCount)
  const data = Object.values(categoryCount)
  
  return { labels, data }
}

export {
  getDashboardData,
  getAllOrders,
  updateOrderStatus,
  processRefund,
  getAllCustomers,
  getReportsData
}