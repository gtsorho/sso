<!--
# Azure SSO Application

Standalone SSO app with Azure AD authentication, Node.js backend, and React frontend.

## Setup

### Azure AD Configuration
1. Register app in Azure Portal
2. Get: Client ID, Tenant ID, Client Secret
3. Add redirect URI: `http://localhost:3000`
4. Enable permissions: User.Read, openid, profile, email

### Backend Setup
```bash
cd sso/backend
npm install
cp .env.example .env
# Edit .env with your Azure credentials
npm start
```

### Frontend Setup
```bash
cd sso/frontend
npm install
cp .env.example .env
# Edit .env with your Azure credentials
npm run dev
```

## API Endpoints
- `POST /api/auth/azure` - Exchange Azure token for JWT
- `GET /api/auth/me` - Get current user (protected)
- `POST /api/auth/logout` - Logout
- `POST /api/auth/refresh` - Refresh JWT token

## Features
✅ Azure AD authentication
✅ JWT token generation
✅ Protected routes
✅ Microsoft Graph integration
✅ Role-based access control ready

## Tech Stack
- Backend: Node.js, Express, JWT, Passport
- Frontend: React, Vite, MSAL, React Router
- Auth: Azure AD, Microsoft Graph API
-->