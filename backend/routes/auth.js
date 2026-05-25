const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const axios = require('axios');
const { verifyToken } = require('../middleware/authMiddleware');

/**
 * @route   POST /api/auth/azure
 * @desc    Exchange Azure AD token for JWT
 * @access  Public
 */
router.post('/azure', async (req, res) => {
  try {
    const { accessToken, idToken } = req.body;

    if (!accessToken) {
      return res.status(400).json({ error: 'Access token is required' });
    }

    // Verify token with Microsoft Graph API
    const graphResponse = await axios.get('https://graph.microsoft.com/v1.0/me', {
      headers: {
        Authorization: `Bearer ${accessToken}`
      },
      params: {
        $select: 'id,mail,userPrincipalName,displayName,givenName,surname,jobTitle,officeLocation,country,city,state,postalCode,streetAddress,usageLocation,preferredLanguage,mobilePhone,businessPhones,createdDateTime'
      }
    });

    const userProfile = graphResponse.data;
    console.log('Raw Graph API response:', userProfile);

    // Extract user information including location/region
    const user = {
      id: userProfile.id,
      email: userProfile.mail || userProfile.userPrincipalName,
      name: userProfile.displayName,
      givenName: userProfile.givenName,
      surname: userProfile.surname,
      jobTitle: userProfile.jobTitle,
      officeLocation: userProfile.officeLocation,
      // Location/Region information
      country: userProfile.country,
      city: userProfile.city,
      state: userProfile.state,
      postalCode: userProfile.postalCode,
      streetAddress: userProfile.streetAddress,
      usageLocation: userProfile.usageLocation, // Two-letter country code (ISO 3166-1 alpha-2)
      preferredLanguage: userProfile.preferredLanguage,
      mobilePhone: userProfile.mobilePhone,
      businessPhones: userProfile.businessPhones,
      createdDateTime: userProfile.createdDateTime,
    };

    console.log('Login user details:',user)

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user.id,
        email: user.email,
        name: user.name,
        roles: ['user'] // Add roles based on your logic
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRY || '24h' }
    );

    res.json({
      success: true,
      token,
      user
    });

  } catch (error) {
    console.error('Azure authentication error:', error.response?.data || error.message);
    res.status(401).json({ 
      error: 'Authentication failed',
      message: error.response?.data?.error?.message || error.message
    });
  }
});

/**
 * @route   GET /api/auth/me
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/me', verifyToken, (req, res) => {
  console.log('Current user:',req.user);
  res.json({
    success: true,
    user: req.user
  });
});

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user (client-side token removal)
 * @access  Private
 */
router.post('/logout', verifyToken, (req, res) => {
  // In a stateless JWT system, logout is handled client-side
  // You can implement token blacklisting here if needed
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
});

/**
 * @route   POST /api/auth/refresh
 * @desc    Refresh JWT token
 * @access  Private
 */
router.post('/refresh', verifyToken, (req, res) => {
  try {
    // Generate new token with same payload
    const newToken = jwt.sign(
      { 
        userId: req.user.userId,
        email: req.user.email,
        name: req.user.name,
        roles: req.user.roles
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRY || '24h' }
    );

    res.json({
      success: true,
      token: newToken
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Token refresh failed',
      message: error.message
    });
  }
});

module.exports = router;
