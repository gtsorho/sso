// client/src/pages/Login.jsx

import { useMsal } from '@azure/msal-react';
import { loginRequest } from '../config/authConfig';
import '../index.css';


function Login() {
  const { instance } = useMsal()

  const handleLogin = async () => {
    try {
      await instance.loginPopup(loginRequest)
    } catch (error) {
      console.error('Login error:', error)
    }
  }

  const handleLoginRedirect = () => {
    instance.loginRedirect(loginRequest)
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>Locker Room</h1>
          <p>Sign in with your work account</p>
        </div>
        
        <div className="login-content">
          <div className="azure-logo">
            <svg width="120" height="120" viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="e399c19f-b68f-429d-b176-18c2117ff73c" x1="-1032.172" x2="-1059.213" y1="145.312" y2="65.426" gradientTransform="matrix(1 0 0 -1 1075 158)" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#114a8b"/>
                  <stop offset="1" stopColor="#0669bc"/>
                </linearGradient>
                <linearGradient id="ac2a6fc2-ca48-4327-9a3c-d4dcc3256e15" x1="-1023.725" x2="-1029.98" y1="108.083" y2="105.968" gradientTransform="matrix(1 0 0 -1 1075 158)" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopOpacity=".3"/>
                  <stop offset=".071" stopOpacity=".2"/>
                  <stop offset=".321" stopOpacity=".1"/>
                  <stop offset=".623" stopOpacity=".05"/>
                  <stop offset="1" stopOpacity="0"/>
                </linearGradient>
                <linearGradient id="a7fee970-a784-4bb1-af8d-63d18e5f7db9" x1="-1027.165" x2="-997.482" y1="147.642" y2="68.561" gradientTransform="matrix(1 0 0 -1 1075 158)" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#3ccbf4"/>
                  <stop offset="1" stopColor="#2892df"/>
                </linearGradient>
              </defs>
              <path fill="url(#e399c19f-b68f-429d-b176-18c2117ff73c)" d="M33.338 6.544h26.038l-27.03 80.087a4.152 4.152 0 0 1-3.933 2.824H8.149a4.145 4.145 0 0 1-3.928-5.47L29.404 9.368a4.152 4.152 0 0 1 3.934-2.825z"/>
              <path fill="#0078d4" d="M71.175 60.261h-41.29a1.911 1.911 0 0 0-1.305 3.309l26.532 24.764a4.171 4.171 0 0 0 2.846 1.121h23.38z"/>
              <path fill="url(#ac2a6fc2-ca48-4327-9a3c-d4dcc3256e15)" d="M33.338 6.544a4.118 4.118 0 0 0-3.943 2.879L4.252 83.917a4.14 4.14 0 0 0 3.908 5.538h20.787a4.443 4.443 0 0 0 3.41-2.9l5.014-14.777 17.91 16.705a4.237 4.237 0 0 0 2.666.972H81.24L71.024 60.261l-29.781.007L59.47 6.544z"/>
              <path fill="url(#a7fee970-a784-4bb1-af8d-63d18e5f7db9)" d="M66.595 9.364a4.145 4.145 0 0 0-3.928-2.82H33.648a4.146 4.146 0 0 1 3.928 2.82l25.184 74.62a4.146 4.146 0 0 1-3.928 5.472h29.02a4.146 4.146 0 0 0 3.927-5.472z"/>
            </svg>
          </div>

          <button className="login-button" onClick={handleLogin}>
            <svg width="21" height="21" viewBox="0 0 21 21" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M10.5 0H0V10.5H10.5V0Z" fill="#F25022"/>
              <path d="M21 0H10.5V10.5H21V0Z" fill="#7FBA00"/>
              <path d="M10.5 10.5H0V21H10.5V10.5Z" fill="#00A4EF"/>
              <path d="M21 10.5H10.5V21H21V10.5Z" fill="#FFB900"/>
            </svg>
            Sign in with Microsoft
          </button>

          <button className="login-button-secondary" onClick={handleLoginRedirect}>
            Sign in with Redirect
          </button>

          <p className="login-info">
            This application uses Azure Active Directory for authentication
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
