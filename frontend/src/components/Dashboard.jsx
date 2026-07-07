// src/App.jsx

import { useState, useEffect } from 'react'
import { useMsal } from '@azure/msal-react'
import { loginRequest, graphConfig } from '../config/authConfig'
import axios from 'axios'
import './Dashboard.css'

function Dashboard() {
  const { instance, accounts } = useMsal()
  const [userProfile, setUserProfile] = useState(null)
  const [backendUserData, setBackendUserData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [backendToken, setBackendToken] = useState(null)
  const [isNewAccount, setIsNewAccount] = useState(false)

  useEffect(() => {
    fetchUserProfile()
  }, [])

  const fetchUserProfile = async () => {
    try {
      const response = await instance.acquireTokenSilent({
        ...loginRequest,
        account: accounts[0]
      })

      // Fetch user profile from Microsoft Graph
      const graphResponse = await axios.get(graphConfig.graphMeEndpoint, {
        headers: {
          Authorization: `Bearer ${response.accessToken}`
        }
      })

      setUserProfile(graphResponse.data)

      // Exchange Azure token for backend JWT
      await exchangeTokenWithBackend(response.accessToken, response.idToken)

      setLoading(false)
    } catch (error) {
      console.error('Error fetching profile:', error)
      setLoading(false)
    }
  }

  const exchangeTokenWithBackend = async (accessToken, idToken) => {
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/auth/azure`,
        { accessToken, idToken }
      )

      if (response.data.success) {
        setBackendToken(response.data.token)
        setBackendUserData(response.data.user)
        
        // Store token in localStorage for future API calls
        localStorage.setItem('jwt_token', response.data.token)
        
        // Check if account is less than 30 days old
        if (response.data.user.createdDateTime) {
          const createdDate = new Date(response.data.user.createdDateTime)
          const now = new Date()
          const daysDiff = Math.floor((now - createdDate) / (1000 * 60 * 60 * 24))
          setIsNewAccount(daysDiff < 30)
        }
      }
    } catch (error) {
      console.error('Error exchanging token:', error)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('jwt_token')
    instance.logoutPopup()
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading profile...</p>
      </div>
    )
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Dashboard</h1>
        <button className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <div className="dashboard-content">
        {/* Conditional Welcome Banner based on account age */}
        {isNewAccount && (
          <div className="welcome-banner new-user">
            <h2>🎉 Welcome to the Team!</h2>
            <p>Your account was created less than 30 days ago. We're excited to have you on board!</p>
          </div>
        )}

        {!isNewAccount && backendUserData?.createdDateTime && (
          <div className="welcome-banner existing-user">
            <h2>👋 Welcome Back!</h2>
            <p>You've been with us for more than 30 days. Thank you for being part of our team!</p>
          </div>
        )}

        {/* Location Information Card - Prominently displayed */}
        {backendUserData && (
          <div className="location-card highlight">
            <h2>📍 Location Information</h2>
            <div className="location-info">
              <div className="location-item">
                <strong>Usage Location:</strong>
                <span className="location-value">
                  {backendUserData.usageLocation || 'Not set'}
                </span>
              </div>
              <div className="location-item">
                <strong>Country:</strong>
                <span className="location-value">
                  {backendUserData.country || 'Not set'}
                </span>
              </div>
              {backendUserData.city && (
                <div className="location-item">
                  <strong>City:</strong>
                  <span className="location-value">{backendUserData.city}</span>
                </div>
              )}
              {backendUserData.state && (
                <div className="location-item">
                  <strong>State:</strong>
                  <span className="location-value">{backendUserData.state}</span>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="profile-card">
          <h2>User Profile</h2>
          {backendUserData ? (
            <div className="profile-info">
              <div className="profile-avatar">
                {backendUserData.name?.charAt(0) || 'U'}
              </div>
              <div className="profile-details">
                <p><strong>Name:</strong> {backendUserData.name}</p>
                <p><strong>Email:</strong> {backendUserData.email}</p>
                <p><strong>Job Title:</strong> {backendUserData.jobTitle || 'N/A'}</p>
                <p><strong>Office Location:</strong> {backendUserData.officeLocation || 'N/A'}</p>
                <p><strong>Preferred Language:</strong> {backendUserData.preferredLanguage || 'N/A'}</p>
                <p><strong>Mobile Phone:</strong> {backendUserData.mobilePhone || 'N/A'}</p>
                {backendUserData.createdDateTime && (
                  <p><strong>Account Created:</strong> {new Date(backendUserData.createdDateTime).toLocaleDateString()}</p>
                )}
                <p><strong>User ID:</strong> {backendUserData.id}</p>
              </div>
            </div>
          ) : (
            <p>No profile data available</p>
          )}
        </div>

        <div className="token-card">
          <h2>Authentication Status</h2>
          <div className="token-info">
            <p><strong>Azure AD:</strong> <span className="status-badge success">Authenticated</span></p>
            <p><strong>Backend JWT:</strong> 
              {backendToken ? (
                <span className="status-badge success">Active</span>
              ) : (
                <span className="status-badge error">Not Available</span>
              )}
            </p>
            {backendToken && (
              <details className="token-details">
                <summary>View JWT Token</summary>
                <code className="token-code">{backendToken}</code>
              </details>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
