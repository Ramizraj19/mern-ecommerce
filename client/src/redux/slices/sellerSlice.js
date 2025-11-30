import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../utils/api'

// Initial state
const initialState = {
  // Products management
  sellerProducts: [],
  currentProduct: null,
  totalProducts: 0,
  totalPages: 0,
  currentPage: 1,
  
  // Dashboard statistics
  dashboardStats: {
    totalProducts: 0,
    totalSales: 0,
    totalEarnings: 0,
    pendingProducts: 0,
    approvedProducts: 0,
    rejectedProducts: 0,
    recentOrders: [],
    monthlyEarnings: []
  },
  
  // UI states
  loading: false,
  productLoading: false,
  statsLoading: false,
  error: null,
  success: false,
  
  // Filters
  filters: {
    search: '',
    category: '',
    isApproved: '',
    isActive: '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  }
}

// Async thunks

// Get seller dashboard stats
export const getSellerStats = createAsyncThunk(
  'seller/getStats',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/seller/dashboard/stats')
      return data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch dashboard stats'
      )
    }
  }
)

// Get seller products with pagination and filters
export const getSellerProducts = createAsyncThunk(
  'seller/getProducts',
  async ({ page = 1, limit = 12, filters = {} }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...filters
      })
      
      const { data } = await api.get(`/seller/products?${params}`)
      return data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch products'
      )
    }
  }
)

// Get single seller product
export const getSellerProduct = createAsyncThunk(
  'seller/getProduct',
  async (productId, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/seller/products/${productId}`)
      return data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch product'
      )
    }
  }
)

// Create new product
export const createSellerProduct = createAsyncThunk(
  'seller/createProduct',
  async (productData, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/seller/products', productData)
      return data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to create product'
      )
    }
  }
)

// Update seller product
export const updateSellerProduct = createAsyncThunk(
  'seller/updateProduct',
  async ({ productId, productData }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/seller/products/${productId}`, productData)
      return data
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update product'
      )
    }
  }
)

// Delete seller product
export const deleteSellerProduct = createAsyncThunk(
  'seller/deleteProduct',
  async (productId, { rejectWithValue }) => {
    try {
      const { data } = await api.delete(`/seller/products/${productId}`)
      return { productId, message: data.message }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to delete product'
      )
    }
  }
)

// Seller slice
const sellerSlice = createSlice({
  name: 'seller',
  initialState,
  reducers: {
    // Clear error and success states
    clearSellerError: (state) => {
      state.error = null
    },
    clearSellerSuccess: (state) => {
      state.success = false
    },
    
    // Reset current product
    clearCurrentProduct: (state) => {
      state.currentProduct = null
    },
    
    // Update filters
    updateFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    
    // Reset filters
    resetFilters: (state) => {
      state.filters = initialState.filters
    },
    
    // Update product in list (optimistic update)
    updateProductInList: (state, action) => {
      const { productId, updates } = action.payload
      const index = state.sellerProducts.findIndex(p => p._id === productId)
      if (index !== -1) {
        state.sellerProducts[index] = { ...state.sellerProducts[index], ...updates }
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // Get seller stats
      .addCase(getSellerStats.pending, (state) => {
        state.statsLoading = true
        state.error = null
      })
      .addCase(getSellerStats.fulfilled, (state, action) => {
        state.statsLoading = false
        state.dashboardStats = action.payload.stats
      })
      .addCase(getSellerStats.rejected, (state, action) => {
        state.statsLoading = false
        state.error = action.payload
      })
      
      // Get seller products
      .addCase(getSellerProducts.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(getSellerProducts.fulfilled, (state, action) => {
        state.loading = false
        state.sellerProducts = action.payload.products
        state.totalProducts = action.payload.totalProducts
        state.totalPages = action.payload.totalPages
        state.currentPage = action.payload.currentPage
      })
      .addCase(getSellerProducts.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      
      // Get single product
      .addCase(getSellerProduct.pending, (state) => {
        state.productLoading = true
        state.error = null
      })
      .addCase(getSellerProduct.fulfilled, (state, action) => {
        state.productLoading = false
        state.currentProduct = action.payload.product
      })
      .addCase(getSellerProduct.rejected, (state, action) => {
        state.productLoading = false
        state.error = action.payload
      })
      
      // Create product
      .addCase(createSellerProduct.pending, (state) => {
        state.loading = true
        state.error = null
        state.success = false
      })
      .addCase(createSellerProduct.fulfilled, (state, action) => {
        state.loading = false
        state.success = true
        state.sellerProducts.unshift(action.payload.product)
        state.totalProducts += 1
      })
      .addCase(createSellerProduct.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      
      // Update product
      .addCase(updateSellerProduct.pending, (state) => {
        state.loading = true
        state.error = null
        state.success = false
      })
      .addCase(updateSellerProduct.fulfilled, (state, action) => {
        state.loading = false
        state.success = true
        state.currentProduct = action.payload.product
        
        // Update in products list
        const index = state.sellerProducts.findIndex(p => p._id === action.payload.product._id)
        if (index !== -1) {
          state.sellerProducts[index] = action.payload.product
        }
      })
      .addCase(updateSellerProduct.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      
      // Delete product
      .addCase(deleteSellerProduct.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(deleteSellerProduct.fulfilled, (state, action) => {
        state.loading = false
        state.success = true
        state.sellerProducts = state.sellerProducts.filter(
          p => p._id !== action.payload.productId
        )
        state.totalProducts -= 1
      })
      .addCase(deleteSellerProduct.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  }
})

// Export actions
export const {
  clearSellerError,
  clearSellerSuccess,
  clearCurrentProduct,
  updateFilters,
  resetFilters,
  updateProductInList
} = sellerSlice.actions

// Selectors
export const selectSellerProducts = (state) => state.seller.sellerProducts
export const selectCurrentProduct = (state) => state.seller.currentProduct
export const selectDashboardStats = (state) => state.seller.dashboardStats
export const selectSellerLoading = (state) => state.seller.loading
export const selectProductLoading = (state) => state.seller.productLoading
export const selectStatsLoading = (state) => state.seller.statsLoading
export const selectSellerError = (state) => state.seller.error
export const selectSellerSuccess = (state) => state.seller.success
export const selectFilters = (state) => state.seller.filters
export const selectPagination = (state) => ({
  totalProducts: state.seller.totalProducts,
  totalPages: state.seller.totalPages,
  currentPage: state.seller.currentPage
})

export default sellerSlice.reducer