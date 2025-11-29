import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'
import toast from 'react-hot-toast'

const API_URL = 'http://localhost:5000/api'

// Configure axios with credentials
const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Async Thunks
export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async ({ productId, quantity = 1, selectedSize = null, selectedColor = null }, { rejectWithValue }) => {
    try {
      const response = await api.post('/cart/add', {
        productId,
        quantity,
        selectedSize,
        selectedColor
      })
      
      toast.success('Item added to cart')
      return response.data
    } catch (error) {
      const message = error.response?.data?.message || error.message
      toast.error(message)
      return rejectWithValue(message)
    }
  }
)

export const getCart = createAsyncThunk(
  'cart/getCart',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/cart')
      return response.data
    } catch (error) {
      const message = error.response?.data?.message || error.message
      return rejectWithValue(message)
    }
  }
)

export const updateCartItem = createAsyncThunk(
  'cart/updateCartItem',
  async ({ productId, quantity, selectedSize, selectedColor }, { rejectWithValue }) => {
    try {
      const response = await api.put('/cart/update', {
        productId,
        quantity,
        selectedSize,
        selectedColor
      })
      
      return response.data
    } catch (error) {
      const message = error.response?.data?.message || error.message
      toast.error(message)
      return rejectWithValue(message)
    }
  }
)

export const removeFromCart = createAsyncThunk(
  'cart/removeFromCart',
  async (productId, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/cart/remove/${productId}`)
      toast.success('Item removed from cart')
      return response.data
    } catch (error) {
      const message = error.response?.data?.message || error.message
      toast.error(message)
      return rejectWithValue(message)
    }
  }
)

export const clearCart = createAsyncThunk(
  'cart/clearCart',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.delete('/cart/clear')
      toast.success('Cart cleared')
      return response.data
    } catch (error) {
      const message = error.response?.data?.message || error.message
      toast.error(message)
      return rejectWithValue(message)
    }
  }
)

export const applyCoupon = createAsyncThunk(
  'cart/applyCoupon',
  async (couponCode, { rejectWithValue }) => {
    try {
      const response = await api.post('/cart/coupon/apply', { couponCode })
      toast.success('Coupon applied successfully')
      return response.data
    } catch (error) {
      const message = error.response?.data?.message || error.message
      toast.error(message)
      return rejectWithValue(message)
    }
  }
)

export const removeCoupon = createAsyncThunk(
  'cart/removeCoupon',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.delete('/cart/coupon/remove')
      toast.success('Coupon removed')
      return response.data
    } catch (error) {
      const message = error.response?.data?.message || error.message
      toast.error(message)
      return rejectWithValue(message)
    }
  }
)

// Initial state
const initialState = {
  items: [],
  itemCount: 0,
  subtotal: 0,
  tax: 0,
  shipping: 0,
  discount: 0,
  total: 0,
  coupon: null,
  isLoading: false,
  error: null
}

// Cart slice
const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    resetCart: (state) => {
      return initialState
    },
    updateLocalQuantity: (state, action) => {
      const { productId, quantity } = action.payload
      const item = state.items.find(item => item.productId === productId)
      if (item && quantity > 0) {
        item.quantity = quantity
        item.total = item.price * quantity
        
        // Recalculate totals
        state.subtotal = state.items.reduce((sum, item) => sum + item.total, 0)
        state.tax = state.subtotal * 0.08
        state.shipping = state.subtotal > 50 ? 0 : 9.99
        state.total = state.subtotal + state.tax + state.shipping - state.discount
        state.itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0)
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // Add to cart
      .addCase(addToCart.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.isLoading = false
        const { cart } = action.payload
        state.items = cart.items
        state.itemCount = cart.itemCount
        state.subtotal = cart.subtotal
        state.tax = cart.tax
        state.shipping = cart.shipping
        state.discount = cart.discount
        state.total = cart.total
        state.coupon = cart.coupon
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      
      // Get cart
      .addCase(getCart.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getCart.fulfilled, (state, action) => {
        state.isLoading = false
        const { cart } = action.payload
        state.items = cart.items
        state.itemCount = cart.itemCount
        state.subtotal = cart.subtotal
        state.tax = cart.tax
        state.shipping = cart.shipping
        state.discount = cart.discount
        state.total = cart.total
        state.coupon = cart.coupon
      })
      .addCase(getCart.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      
      // Update cart item
      .addCase(updateCartItem.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(updateCartItem.fulfilled, (state, action) => {
        state.isLoading = false
        const { cart } = action.payload
        state.items = cart.items
        state.itemCount = cart.itemCount
        state.subtotal = cart.subtotal
        state.tax = cart.tax
        state.shipping = cart.shipping
        state.discount = cart.discount
        state.total = cart.total
        state.coupon = cart.coupon
      })
      .addCase(updateCartItem.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      
      // Remove from cart
      .addCase(removeFromCart.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(removeFromCart.fulfilled, (state, action) => {
        state.isLoading = false
        const { cart } = action.payload
        state.items = cart.items
        state.itemCount = cart.itemCount
        state.subtotal = cart.subtotal
        state.tax = cart.tax
        state.shipping = cart.shipping
        state.discount = cart.discount
        state.total = cart.total
        state.coupon = cart.coupon
      })
      .addCase(removeFromCart.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      
      // Clear cart
      .addCase(clearCart.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(clearCart.fulfilled, (state) => {
        state.isLoading = false
        return initialState
      })
      .addCase(clearCart.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      
      // Apply coupon
      .addCase(applyCoupon.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(applyCoupon.fulfilled, (state, action) => {
        state.isLoading = false
        const { cart } = action.payload
        state.items = cart.items
        state.itemCount = cart.itemCount
        state.subtotal = cart.subtotal
        state.tax = cart.tax
        state.shipping = cart.shipping
        state.discount = cart.discount
        state.total = cart.total
        state.coupon = cart.coupon
      })
      .addCase(applyCoupon.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      
      // Remove coupon
      .addCase(removeCoupon.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(removeCoupon.fulfilled, (state, action) => {
        state.isLoading = false
        const { cart } = action.payload
        state.items = cart.items
        state.itemCount = cart.itemCount
        state.subtotal = cart.subtotal
        state.tax = cart.tax
        state.shipping = cart.shipping
        state.discount = cart.discount
        state.total = cart.total
        state.coupon = cart.coupon
      })
      .addCase(removeCoupon.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
  }
})

export const { clearError, resetCart, updateLocalQuantity } = cartSlice.actions
export default cartSlice.reducer