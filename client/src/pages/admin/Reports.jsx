import React, { useState, useEffect } from 'react'
import {
  ChartBarIcon,
  CurrencyDollarIcon,
  ShoppingBagIcon,
  UserGroupIcon,
  TruckIcon,
  ArrowDownTrayIcon,
  CalendarIcon,
  PrinterIcon,
  EyeIcon,
  FunnelIcon
} from '@heroicons/react/24/outline'
import { Line, Bar, Doughnut, Area } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
} from 'chart.js'
import axios from 'axios'
import toast from 'react-hot-toast'

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
)

const Reports = () => {
  const [reportData, setReportData] = useState({
    overview: {
      totalRevenue: 0,
      totalOrders: 0,
      averageOrderValue: 0,
      totalCustomers: 0,
      newCustomers: 0,
      returningCustomers: 0,
      conversionRate: 0,
      refundRate: 0
    },
    salesChart: { labels: [], data: [] },
    ordersChart: { labels: [], data: [] },
    topProducts: [],
    topCategories: [],
    customerAnalytics: {
      demographics: { labels: [], data: [] },
      acquisition: { labels: [], data: [] }
    },
    revenueBreakdown: { labels: [], data: [] },
    performanceMetrics: {
      pageViews: 0,
      sessionDuration: 0,
      bounceRate: 0,
      cartAbandonmentRate: 0
    }
  })
  const [isLoading, setIsLoading] = useState(true)
  const [dateRange, setDateRange] = useState('30') // days
  const [reportType, setReportType] = useState('overview')
  const [comparisonPeriod, setComparisonPeriod] = useState('previous')

  useEffect(() => {
    fetchReportData()
  }, [dateRange, comparisonPeriod])

  const fetchReportData = async () => {
    try {
      setIsLoading(true)
      // const response = await axios.get(`/api/admin/reports?range=${dateRange}&comparison=${comparisonPeriod}`)
      // setReportData(response.data)
      
      // Sample data for demonstration
      const sampleData = {
        overview: {
          totalRevenue: 125450.75,
          totalOrders: 342,
          averageOrderValue: 366.81,
          totalCustomers: 1247,
          newCustomers: 89,
          returningCustomers: 253,
          conversionRate: 3.4,
          refundRate: 2.1
        },
        salesChart: {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
          data: [12000, 19000, 15000, 25000, 22000, 30000]
        },
        ordersChart: {
          labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
          data: [85, 92, 78, 87]
        },
        topProducts: [
          { name: 'iPhone 15 Pro', sales: 156, revenue: 155844 },
          { name: 'MacBook Air M2', sales: 89, revenue: 106788 },
          { name: 'iPad Pro', sales: 134, revenue: 133866 },
          { name: 'AirPods Pro', sales: 245, revenue: 61250 },
          { name: 'Apple Watch', sales: 178, revenue: 71200 }
        ],
        topCategories: [
          { name: 'Electronics', sales: 456, revenue: 234567 },
          { name: 'Clothing', sales: 234, revenue: 123456 },
          { name: 'Books', sales: 345, revenue: 67890 },
          { name: 'Home & Garden', sales: 123, revenue: 45678 },
          { name: 'Sports', sales: 89, revenue: 23456 }
        ],
        customerAnalytics: {
          demographics: {
            labels: ['18-24', '25-34', '35-44', '45-54', '55+'],
            data: [15, 35, 25, 15, 10]
          },
          acquisition: {
            labels: ['Organic Search', 'Social Media', 'Email', 'Direct', 'Referrals'],
            data: [40, 25, 15, 12, 8]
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
      }
      
      setReportData(sampleData)
    } catch (error) {
      toast.error('Failed to load report data')
    } finally {
      setIsLoading(false)
    }
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom'
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  }

  const salesChartData = {
    labels: reportData.salesChart.labels,
    datasets: [
      {
        label: 'Revenue ($)',
        data: reportData.salesChart.data,
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4
      }
    ]
  }

  const ordersChartData = {
    labels: reportData.ordersChart.labels,
    datasets: [
      {
        label: 'Orders',
        data: reportData.ordersChart.data,
        backgroundColor: 'rgba(16, 185, 129, 0.8)',
        borderColor: 'rgba(16, 185, 129, 1)',
        borderWidth: 1
      }
    ]
  }

  const customerDemographicsData = {
    labels: reportData.customerAnalytics.demographics.labels,
    datasets: [
      {
        data: reportData.customerAnalytics.demographics.data,
        backgroundColor: [
          '#FF6384',
          '#36A2EB',
          '#FFCE56',
          '#4BC0C0',
          '#9966FF'
        ]
      }
    ]
  }

  const customerAcquisitionData = {
    labels: reportData.customerAnalytics.acquisition.labels,
    datasets: [
      {
        data: reportData.customerAnalytics.acquisition.data,
        backgroundColor: [
          '#FF6384',
          '#36A2EB',
          '#FFCE56',
          '#4BC0C0',
          '#9966FF'
        ]
      }
    ]
  }

  const revenueBreakdownData = {
    labels: reportData.revenueBreakdown.labels,
    datasets: [
      {
        data: reportData.revenueBreakdown.data,
        backgroundColor: [
          '#4F46E5',
          '#10B981',
          '#F59E0B',
          '#EF4444'
        ]
      }
    ]
  }

  const exportReport = (format) => {
    // Implementation would depend on the format (PDF, Excel, CSV)
    toast.success(`Exporting report as ${format}...`)
  }

  const printReport = () => {
    window.print()
  }

  const kpiCards = [
    {
      title: 'Total Revenue',
      value: `$${reportData.overview.totalRevenue.toLocaleString()}`,
      change: '+12.5%',
      changeType: 'increase',
      icon: CurrencyDollarIcon,
      color: 'bg-green-500'
    },
    {
      title: 'Total Orders',
      value: reportData.overview.totalOrders.toLocaleString(),
      change: '+8.3%',
      changeType: 'increase',
      icon: ShoppingBagIcon,
      color: 'bg-blue-500'
    },
    {
      title: 'Avg Order Value',
      value: `$${reportData.overview.averageOrderValue.toFixed(2)}`,
      change: '+4.2%',
      changeType: 'increase',
      icon: ChartBarIcon,
      color: 'bg-purple-500'
    },
    {
      title: 'Total Customers',
      value: reportData.overview.totalCustomers.toLocaleString(),
      change: '+15.1%',
      changeType: 'increase',
      icon: UserGroupIcon,
      color: 'bg-indigo-500'
    },
    {
      title: 'New Customers',
      value: reportData.overview.newCustomers.toLocaleString(),
      change: '+23.4%',
      changeType: 'increase',
      icon: UserGroupIcon,
      color: 'bg-yellow-500'
    },
    {
      title: 'Conversion Rate',
      value: `${reportData.overview.conversionRate}%`,
      change: '+0.3%',
      changeType: 'increase',
      icon: TruckIcon,
      color: 'bg-pink-500'
    }
  ]

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Analytics & Reports</h1>
            <p className="text-gray-600">Comprehensive business insights and analytics</p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 3 months</option>
              <option value="365">Last year</option>
            </select>
            <button
              onClick={printReport}
              className="flex items-center px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <PrinterIcon className="h-4 w-4 mr-2" />
              Print
            </button>
            <div className="relative">
              <button
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                onClick={() => exportReport('PDF')}
              >
                <ArrowDownTrayIcon className="h-4 w-4 mr-2" />
                Export
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        {kpiCards.map((kpi, index) => {
          const Icon = kpi.icon
          return (
            <div key={index} className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600 mb-1">{kpi.title}</p>
                  <p className="text-xl font-bold text-gray-900">{kpi.value}</p>
                  <div className={`flex items-center mt-1 text-sm ${
                    kpi.changeType === 'increase' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {kpi.change}
                  </div>
                </div>
                <div className={`p-3 rounded-full ${kpi.color}`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Report Navigation */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'sales', label: 'Sales Analysis' },
            { id: 'products', label: 'Product Performance' },
            { id: 'customers', label: 'Customer Analytics' },
            { id: 'marketing', label: 'Marketing Performance' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setReportType(tab.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                reportType === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {reportType === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sales Chart */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Trend</h3>
            <div className="h-80">
              <Line data={salesChartData} options={chartOptions} />
            </div>
          </div>

          {/* Orders Chart */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Orders Overview</h3>
            <div className="h-80">
              <Bar data={ordersChartData} options={chartOptions} />
            </div>
          </div>

          {/* Performance Metrics */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Metrics</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Page Views</span>
                <span className="font-semibold">{reportData.performanceMetrics.pageViews.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Avg Session Duration</span>
                <span className="font-semibold">{reportData.performanceMetrics.sessionDuration}m</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Bounce Rate</span>
                <span className="font-semibold">{reportData.performanceMetrics.bounceRate}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Cart Abandonment</span>
                <span className="font-semibold text-red-600">{reportData.performanceMetrics.cartAbandonmentRate}%</span>
              </div>
            </div>
          </div>

          {/* Revenue Breakdown */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Breakdown</h3>
            <div className="h-80">
              <Doughnut data={revenueBreakdownData} options={{...chartOptions, plugins: { legend: { position: 'bottom' }}}} />
            </div>
          </div>
        </div>
      )}

      {reportType === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Products */}
          <div className="bg-white rounded-lg shadow-sm">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Top Selling Products</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sales</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {reportData.topProducts.map((product, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{product.name}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">{product.sales}</td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">${product.revenue.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Top Categories */}
          <div className="bg-white rounded-lg shadow-sm">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Top Categories</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sales</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {reportData.topCategories.map((category, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{category.name}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">{category.sales}</td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">${category.revenue.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {reportType === 'customers' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Customer Demographics */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Customer Age Groups</h3>
            <div className="h-80">
              <Doughnut data={customerDemographicsData} options={{...chartOptions, plugins: { legend: { position: 'bottom' }}}} />
            </div>
          </div>

          {/* Customer Acquisition */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Customer Acquisition Channels</h3>
            <div className="h-80">
              <Doughnut data={customerAcquisitionData} options={{...chartOptions, plugins: { legend: { position: 'bottom' }}}} />
            </div>
          </div>

          {/* Customer Stats */}
          <div className="bg-white p-6 rounded-lg shadow-sm lg:col-span-2">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Customer Statistics</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{reportData.overview.totalCustomers}</div>
                <div className="text-sm text-gray-600">Total Customers</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{reportData.overview.newCustomers}</div>
                <div className="text-sm text-gray-600">New Customers</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{reportData.overview.returningCustomers}</div>
                <div className="text-sm text-gray-600">Returning Customers</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">{reportData.overview.conversionRate}%</div>
                <div className="text-sm text-gray-600">Conversion Rate</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Additional Report Sections */}
      {reportType === 'sales' && (
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed Sales Analysis</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">${reportData.overview.totalRevenue.toLocaleString()}</div>
              <div className="text-sm text-blue-800">Total Revenue</div>
              <div className="text-xs text-green-600 mt-1">↗ +12.5% vs previous period</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{reportData.overview.totalOrders}</div>
              <div className="text-sm text-green-800">Total Orders</div>
              <div className="text-xs text-green-600 mt-1">↗ +8.3% vs previous period</div>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">${reportData.overview.averageOrderValue}</div>
              <div className="text-sm text-purple-800">Average Order Value</div>
              <div className="text-xs text-green-600 mt-1">↗ +4.2% vs previous period</div>
            </div>
          </div>
          <div className="h-96">
            <Line data={salesChartData} options={{...chartOptions, plugins: { title: { display: true, text: 'Sales Trend Over Time' }}}} />
          </div>
        </div>
      )}

      {reportType === 'marketing' && (
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Marketing Performance</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-md font-medium text-gray-700 mb-3">Traffic Sources</h4>
              <div className="h-64">
                <Doughnut data={customerAcquisitionData} options={{...chartOptions, plugins: { legend: { position: 'bottom' }}}} />
              </div>
            </div>
            <div>
              <h4 className="text-md font-medium text-gray-700 mb-3">Campaign Performance</h4>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <span className="text-sm font-medium">Email Campaign #1</span>
                  <span className="text-sm text-green-600">5.2% CTR</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <span className="text-sm font-medium">Social Media Ads</span>
                  <span className="text-sm text-green-600">3.8% CTR</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <span className="text-sm font-medium">Google Ads</span>
                  <span className="text-sm text-green-600">4.1% CTR</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <span className="text-sm font-medium">Affiliate Program</span>
                  <span className="text-sm text-green-600">2.9% CTR</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Reports