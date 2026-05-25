import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useMsal, useIsAuthenticated } from '@azure/msal-react'
import { loginRequest } from './config/authConfig'
import Login from './components/Login'
import Dashboard from './components/Dashboard'
import ProtectedRoute from './components/ProtectedRoute'
import './App.css'

function App() {
  const { instance } = useMsal()
  const isAuthenticated = useIsAuthenticated()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Handle redirect promise on page load
    instance.handleRedirectPromise()
      .then(() => {
        setLoading(false)
        // Automatically trigger sign-in if not authenticated
        if (!isAuthenticated) {
          instance.loginRedirect(loginRequest)
        }
      })
      .catch((error) => {
        console.error('Redirect error:', error)
        setLoading(false)
      })
  }, [instance, isAuthenticated])

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    )
  }

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route 
            path="/login" 
            element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login />} 
          />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/" 
            element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} />} 
          />
        </Routes>
      </div>
    </Router>
  )
}

export default App
