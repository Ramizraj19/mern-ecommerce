import { Routes, Route } from 'react-router-dom'
import { useEffect, Suspense } from 'react'
import { useDispatch } from 'react-redux'
import { HelmetProvider } from 'react-helmet-async'

// Components
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import LoadingSpinner from './components/common/LoadingSpinner'
import ErrorBoundary from './components/common/ErrorBoundary'

// Simple test component
const SimpleHome = () => (
  <div className="container mx-auto px-4 py-8">
    <h1 className="text-3xl font-bold mb-4">MERN E-commerce</h1>
    <p>Application is working! 🎉</p>
    <div className="mt-4">
      <a href="/products" className="bg-blue-600 text-white px-4 py-2 rounded">Shop Now</a>
    </div>
  </div>
)

// Utils
import { loadUser } from './redux/slices/authSlice'

function App() {
  const dispatch = useDispatch()

  useEffect(() => {
    dispatch(loadUser())
  }, [dispatch])

  return (
    <HelmetProvider>
      <ErrorBoundary>
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="flex-grow">
            <Suspense fallback={<LoadingSpinner />}>
              <Routes>
                <Route path="/" element={<SimpleHome />} />
                <Route path="*" element={
                  <div className="container mx-auto px-4 py-8 text-center">
                    <h2 className="text-2xl font-bold mb-4">Page Not Found</h2>
                    <p>The page you're looking for doesn't exist.</p>
                    <a href="/" className="text-blue-600 hover:underline">Go Home</a>
                  </div>
                } />
              </Routes>
            </Suspense>
          </main>
          <Footer />
        </div>
      </ErrorBoundary>
    </HelmetProvider>
  )
}

export default App