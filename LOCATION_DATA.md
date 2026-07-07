<!--

# Azure AD User Location/Region Data
 
## Overview

The application now retrieves user location and region information from Azure Active Directory via Microsoft Graph API.

## Available Location Fields

### From Microsoft Graph API (`/me` endpoint)

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `country` | string | Country/region name | "United States" |
| `city` | string | City name | "Seattle" |
| `state` | string | State or province | "Washington" |
| `postalCode` | string | Postal/ZIP code | "98052" |
| `streetAddress` | string | Street address | "1 Microsoft Way" |
| `usageLocation` | string | **Two-letter country code (ISO 3166-1 alpha-2)** | "US", "GB", "GH" |
| `officeLocation` | string | Office location | "Building 18/2111" |
| `preferredLanguage` | string | Preferred language | "en-US" |

## Most Reliable Field: `usageLocation`

**`usageLocation`** is the most reliable field for determining a user's region because:
- ✅ It's a **required field** for license assignment in Microsoft 365
- ✅ Always returns a **standardized ISO 3166-1 alpha-2 country code**
- ✅ Used by Microsoft for compliance and data residency
- ✅ Less likely to be null/empty

### Example Values
- `US` - United States
- `GB` - United Kingdom
- `GH` - Ghana
- `CA` - Canada
- `DE` - Germany

## How It Works

### Backend (`routes/auth.js`)
```javascript
const graphResponse = await axios.get('https://graph.microsoft.com/v1.0/me', {
  headers: {
    Authorization: `Bearer ${accessToken}`
  }
});

const user = {
  // ... other fields
  country: userProfile.country,
  city: userProfile.city,
  state: userProfile.state,
  usageLocation: userProfile.usageLocation, // Most reliable
  preferredLanguage: userProfile.preferredLanguage,
};
```

### Frontend (`Dashboard.jsx`)
```javascript
<p><strong>Country:</strong> {userProfile.country || 'N/A'}</p>
<p><strong>City:</strong> {userProfile.city || 'N/A'}</p>
<p><strong>Usage Location:</strong> {userProfile.usageLocation || 'N/A'}</p>
```

## Important Notes

### 1. Data Availability
- Not all fields are guaranteed to be populated
- Depends on what's configured in Azure AD user profile
- Admin must set these values in Azure Portal

### 2. Required Permissions
The app already requests `User.Read` permission which includes:
- Basic profile information
- Location data
- Contact information

### 3. Setting Location in Azure AD

**For Administrators:**
1. Go to Azure Portal → Azure Active Directory → Users
2. Select a user
3. Click "Edit properties"
4. Under "Contact information" section:
   - Set Country/region
   - Set City
   - Set State/province
   - Set Postal code
   - Set Street address
5. Under "Settings" section:
   - Set Usage location (required for licenses)

## Usage Examples

### Example 1: Filter Users by Country
```javascript
// Backend
const token = jwt.sign(
  { 
    userId: user.id,
    email: user.email,
    country: user.country,
    usageLocation: user.usageLocation,
    roles: ['user']
  },
  process.env.JWT_SECRET,
  { expiresIn: '24h' }
);
```

### Example 2: Display Location Badge
```javascript
// Frontend
{userProfile.usageLocation && (
  <span className="location-badge">
    📍 {userProfile.usageLocation}
  </span>
)}
```

### Example 3: Region-Based Access Control
```javascript
// Backend middleware
const checkRegion = (allowedRegions) => {
  return (req, res, next) => {
    const userRegion = req.user.usageLocation;
    
    if (!allowedRegions.includes(userRegion)) {
      return res.status(403).json({ 
        error: 'Access restricted to specific regions' 
      });
    }
    
    next();
  };
};

// Usage
router.get('/regional-data', 
  verifyToken, 
  checkRegion(['US', 'GB', 'GH']), 
  (req, res) => {
    // Only users from US, GB, or GH can access
  }
);
```

## Troubleshooting

### Location Data is Empty/Null

**Possible Causes:**
1. User profile not fully configured in Azure AD
2. Admin hasn't set location fields
3. Insufficient permissions (unlikely with User.Read)

**Solutions:**
1. Ask Azure AD admin to populate user profiles
2. Use `usageLocation` as primary field (most likely to be set)
3. Provide fallback values in your application

### Getting More Detailed Location

If you need more detailed location data:
1. Request additional Graph API permissions
2. Use IP-based geolocation as fallback
3. Ask users to update their profile

## Best Practices

1. **Always use `usageLocation` as primary region identifier**
2. **Provide fallback values** for null/empty fields
3. **Don't rely solely on city/state** - they're often empty
4. **Cache location data** in your JWT token
5. **Validate country codes** against ISO 3166-1 alpha-2 standard

## Reference

- [Microsoft Graph User Resource](https://learn.microsoft.com/en-us/graph/api/resources/user)
- [ISO 3166-1 alpha-2 Country Codes](https://en.wikipedia.org/wiki/ISO_3166-1_alpha-2)
- [Azure AD User Profile Properties](https://learn.microsoft.com/en-us/azure/active-directory/fundamentals/active-directory-users-profile-azure-portal)
-->