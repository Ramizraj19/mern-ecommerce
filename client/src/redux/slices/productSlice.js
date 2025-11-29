import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../utils/api'

// Fetch all products
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (params = {}, { rejectWithValue }) => {
    try {
      const { page = 1, limit = 12, category, search, sort, minPrice, maxPrice, brand, rating } = params
      let url = `/api/products?page=${page}&limit=${limit}`
      
      if (category && category !== 'All') url += `&category=${category}`
      if (search) url += `&search=${search}`
      if (sort) url += `&sort=${sort}`
      if (minPrice) url += `&minPrice=${minPrice}`
      if (maxPrice) url += `&maxPrice=${maxPrice}`
      if (brand) url += `&brand=${brand}`
      if (rating) url += `&rating=${rating}`
      
      const response = await api.get(url)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch products')
    }
  }
)

// Fetch single product
export const fetchProduct = createAsyncThunk(
  'products/fetchProduct',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/api/products/${id}`)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch product')
    }
  }
)

// Fetch featured products
export const fetchFeaturedProducts = createAsyncThunk(
  'products/fetchFeaturedProducts',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/api/products/featured')
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch featured products')
    }
  }
)

// Get All Products (for admin)
export const getAllProducts = createAsyncThunk(
  'products/getAllProducts',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/api/products')
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch products')
    }
  }
)

// Wishlist functions
export const getWishlist = createAsyncThunk(
  'products/getWishlist',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/api/wishlist')
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch wishlist')
    }
  }
)

export const removeFromWishlist = createAsyncThunk(
  'products/removeFromWishlist',
  async (productId, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/api/wishlist/${productId}`)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to remove from wishlist')
    }
  }
)

export const clearWishlist = createAsyncThunk(
  'products/clearWishlist',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.delete('/api/wishlist')
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to clear wishlist')
    }
  }
)

// Get product by ID (Admin)
export const getProductById = createAsyncThunk(
  'products/getProductById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/api/admin/products/${id}`)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch product')
    }
  }
)

// Fetch admin products
export const fetchAdminProducts = createAsyncThunk(
  'products/fetchAdminProducts',
  async (params = {}, { rejectWithValue }) => {
    try {
      const { page = 1, limit = 10, search, category, status } = params
      let url = `/api/admin/products?page=${page}&limit=${limit}`
      
      if (search) url += `&search=${search}`
      if (category && category !== 'All') url += `&category=${category}`
      if (status) url += `&status=${status}`
      
      const response = await api.get(url)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch admin products')
    }
  }
)

// Create product (Admin)
export const createProduct = createAsyncThunk(
  'products/createProduct',
  async (productData, { rejectWithValue }) => {
    try {
      const response = await api.post('/api/admin/products', productData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create product')
    }
  }
)

// Update product (Admin)
export const updateProduct = createAsyncThunk(
  'products/updateProduct',
  async ({ id, productData }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/api/admin/products/${id}`, productData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update product')
    }
  }
)

// Delete product (Admin)
export const deleteProduct = createAsyncThunk(
  'products/deleteProduct',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/api/admin/products/${id}`)
      return { id, ...response.data }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete product')
    }
  }
)

// Toggle product status (Admin)
export const toggleProductStatus = createAsyncThunk(
  'products/toggleProductStatus',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/api/admin/products/${id}/toggle-status`)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to toggle product status')
    }
  }
)

// Create product review
export const createReview = createAsyncThunk(
  'products/createReview',
  async ({ productId, reviewData }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/api/products/${productId}/reviews`, reviewData)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create review')
    }
  }
)

const initialState = {
  products: [],
  adminProducts: [],
  featuredProducts: [],
  product: null,
  currentProduct: null,
  wishlist: [],
  isLoading: false,
  error: null,
  totalPages: 1,
  currentPage: 1,
  totalProducts: 0,
  categories: [],
  brands: [],
  filters: {},
  stats: null,
}

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    clearProduct: (state) => {
      state.product = null
    },
    setFilters: (state, action) => {
      state.filters = action.payload
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Products
      .addCase(fetchProducts.pending, (state) => {
        state.isLoading = true
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.isLoading = false
        state.products = action.payload.products
        state.totalPages = action.payload.pagination?.totalPages || 1
        state.currentPage = action.payload.pagination?.currentPage || 1
        state.totalProducts = action.payload.pagination?.totalProducts || 0
        state.categories = action.payload.filters?.categories || []
        state.brands = action.payload.filters?.brands || []
        state.error = null
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      
      // Fetch Single Product
      .addCase(fetchProduct.pending, (state) => {
        state.isLoading = true
      })
      .addCase(fetchProduct.fulfilled, (state, action) => {
        state.isLoading = false
        state.product = action.payload.product
        state.error = null
      })
      .addCase(fetchProduct.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      
      // Create Review
      .addCase(createReview.pending, (state) => {
        state.isLoading = true
      })
      .addCase(createReview.fulfilled, (state, action) => {
        state.isLoading = false
        if (state.product) {
          state.product = action.payload.product
        }
        state.error = null
      })
      .addCase(createReview.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      
      // Fetch Featured Products
      .addCase(fetchFeaturedProducts.pending, (state) => {
        state.isLoading = true
      })
      .addCase(fetchFeaturedProducts.fulfilled, (state, action) => {
        state.isLoading = false
        state.featuredProducts = action.payload.products
        state.error = null
      })
      .addCase(fetchFeaturedProducts.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      
      // Fetch Admin Products
      .addCase(fetchAdminProducts.pending, (state) => {
        state.isLoading = true
      })
      .addCase(fetchAdminProducts.fulfilled, (state, action) => {
        state.isLoading = false
        state.adminProducts = action.payload.products
        state.totalPages = action.payload.pagination?.totalPages || 1
        state.currentPage = action.payload.pagination?.currentPage || 1
        state.totalProducts = action.payload.pagination?.totalProducts || 0
        state.stats = action.payload.stats
        state.error = null
      })
      .addCase(fetchAdminProducts.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      
      // Create Product
      .addCase(createProduct.pending, (state) => {
        state.isLoading = true
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.isLoading = false
        state.adminProducts.unshift(action.payload.product)
        state.error = null
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      
      // Update Product
      .addCase(updateProduct.pending, (state) => {
        state.isLoading = true
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.isLoading = false
        const index = state.adminProducts.findIndex(p => p._id === action.payload.product._id)
        if (index !== -1) {
          state.adminProducts[index] = action.payload.product
        }
        state.error = null
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      
      // Delete Product
      .addCase(deleteProduct.pending, (state) => {
        state.isLoading = true
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.isLoading = false
        state.adminProducts = state.adminProducts.filter(p => p._id !== action.payload.id)
        state.error = null
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      
      // Toggle Product Status
      .addCase(toggleProductStatus.fulfilled, (state, action) => {
        const index = state.adminProducts.findIndex(p => p._id === action.payload.product._id)
        if (index !== -1) {
          state.adminProducts[index] = action.payload.product
        }
      })
      
      // Get Product By ID (Admin)
      .addCase(getProductById.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getProductById.fulfilled, (state, action) => {
        state.isLoading = false
        state.currentProduct = action.payload.product
        state.error = null
      })
      .addCase(getProductById.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })

      // Get All Products
      .addCase(getAllProducts.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getAllProducts.fulfilled, (state, action) => {
        state.isLoading = false
        state.products = action.payload.products || action.payload
        state.error = null
      })
      .addCase(getAllProducts.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })

      // Wishlist actions
      .addCase(getWishlist.fulfilled, (state, action) => {
        state.wishlist = action.payload.wishlist || []
      })
      .addCase(removeFromWishlist.fulfilled, (state, action) => {
        state.wishlist = state.wishlist.filter(item => item._id !== action.payload.productId)
      })
      .addCase(clearWishlist.fulfilled, (state) => {
        state.wishlist = []
      })
  },
})

export const { clearError, clearProduct, setFilters } = productSlice.actions
export default productSlice.reducer