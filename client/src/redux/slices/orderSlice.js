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
export const createOrder = createAsyncThunk(
  'orders/createOrder',
  async (orderData, { rejectWithValue }) => {
    try {
      const response = await api.post('/orders', orderData)
      toast.success('Order placed successfully!')
      return response.data
    } catch (error) {
      const message = error.response?.data?.message || error.message
      toast.error(message)
      return rejectWithValue(message)
    }
  }
)

export const getUserOrders = createAsyncThunk(
  'orders/getUserOrders',
  async ({ page = 1, limit = 10, status = 'all' }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/orders/user?page=${page}&limit=${limit}&status=${status}`)
      return response.data
    } catch (error) {
      const message = error.response?.data?.message || error.message
      return rejectWithValue(message)
    }
  }
)

export const getOrderById = createAsyncThunk(
  'orders/getOrderById',
  async (orderId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/orders/${orderId}`)
      return response.data
    } catch (error) {
      const message = error.response?.data?.message || error.message
      return rejectWithValue(message)
    }
  }
)

export const cancelOrder = createAsyncThunk(
  'orders/cancelOrder',
  async ({ orderId, reason }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/orders/${orderId}/cancel`, { reason })
      toast.success('Order cancelled successfully')
      return response.data
    } catch (error) {
      const message = error.response?.data?.message || error.message
      toast.error(message)
      return rejectWithValue(message)
    }
  }
)

export const createPaymentIntent = createAsyncThunk(
  'orders/createPaymentIntent',
  async (orderId, { rejectWithValue }) => {
    try {
      const response = await api.post('/orders/payment/create-intent', { orderId })
      return response.data
    } catch (error) {
      const message = error.response?.data?.message || error.message
      toast.error(message)
      return rejectWithValue(message)
    }
  }
)

export const confirmPayment = createAsyncThunk(
  'orders/confirmPayment',
  async ({ orderId, paymentIntentId }, { rejectWithValue }) => {
    try {
      const response = await api.post('/orders/payment/confirm', {
        orderId,
        paymentIntentId
      })
      toast.success('Payment confirmed successfully!')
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
  orders: [],
  currentOrder: null,
  isLoading: false,
  isCreatingOrder: false,
  isProcessingPayment: false,
  error: null,
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalOrders: 0,
    hasNext: false,
    hasPrev: false
  },
  paymentIntent: null
}

// Order slice
const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    clearCurrentOrder: (state) => {
      state.currentOrder = null
    },
    clearPaymentIntent: (state) => {
      state.paymentIntent = null
    },
    resetOrders: (state) => {
      return initialState
    }
  },
  extraReducers: (builder) => {
    builder
      // Create order
      .addCase(createOrder.pending, (state) => {
        state.isCreatingOrder = true
        state.error = null
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.isCreatingOrder = false
        state.currentOrder = action.payload.order
        // Add to beginning of orders array if exists
        if (state.orders.length > 0) {
          state.orders.unshift(action.payload.order)
        }
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.isCreatingOrder = false
        state.error = action.payload
      })
      
      // Get user orders
      .addCase(getUserOrders.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getUserOrders.fulfilled, (state, action) => {
        state.isLoading = false
        state.orders = action.payload.orders
        state.pagination = action.payload.pagination
      })
      .addCase(getUserOrders.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      
      // Get order by ID
      .addCase(getOrderById.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getOrderById.fulfilled, (state, action) => {
        state.isLoading = false
        state.currentOrder = action.payload.order
      })
      .addCase(getOrderById.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      
      // Cancel order
      .addCase(cancelOrder.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(cancelOrder.fulfilled, (state, action) => {
        state.isLoading = false
        const updatedOrder = action.payload.order
        
        // Update current order if it matches
        if (state.currentOrder && state.currentOrder._id === updatedOrder._id) {
          state.currentOrder = updatedOrder
        }
        
        // Update in orders array
        const orderIndex = state.orders.findIndex(order => order._id === updatedOrder._id)
        if (orderIndex !== -1) {
          state.orders[orderIndex] = updatedOrder
        }
      })
      .addCase(cancelOrder.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      
      // Create payment intent
      .addCase(createPaymentIntent.pending, (state) => {
        state.isProcessingPayment = true
        state.error = null
      })
      .addCase(createPaymentIntent.fulfilled, (state, action) => {
        state.isProcessingPayment = false
        state.paymentIntent = action.payload
      })
      .addCase(createPaymentIntent.rejected, (state, action) => {
        state.isProcessingPayment = false
        state.error = action.payload
      })
      
      // Confirm payment
      .addCase(confirmPayment.pending, (state) => {
        state.isProcessingPayment = true
        state.error = null
      })
      .addCase(confirmPayment.fulfilled, (state, action) => {
        state.isProcessingPayment = false
        state.currentOrder = action.payload.order
        state.paymentIntent = null
        
        // Update in orders array
        const orderIndex = state.orders.findIndex(order => order._id === action.payload.order._id)
        if (orderIndex !== -1) {
          state.orders[orderIndex] = action.payload.order
        }
      })
      .addCase(confirmPayment.rejected, (state, action) => {
        state.isProcessingPayment = false
        state.error = action.payload
      })
  }
})

export const { 
  clearError, 
  clearCurrentOrder, 
  clearPaymentIntent, 
  resetOrders 
} = orderSlice.actions

export default orderSlice.reducer