import { Navigate, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectUser, selectAuthLoading } from '../redux/slices/authSlice'
import LoadingSpinner from './common/LoadingSpinner'

const SellerProtected = ({ children }) => {
  const user = useSelector(selectUser)
  const loading = useSelector(selectAuthLoading)
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    )
  }

  if (!user) {
    // Redirect to login with the intended destination
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Check if user has seller or admin role
  if (user.role !== 'seller' && user.role !== 'admin') {
    return <Navigate to="/unauthorized" replace />
  }

  return children
}

export default SellerProtected