const passport = require('passport');
const { BearerStrategy } = require('passport-azure-ad');

const options = {
  identityMetadata: `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID}/.well-known/openid-configuration`,
  clientID: process.env.AZURE_CLIENT_ID,
  audience: [
    `api://${process.env.AZURE_CLIENT_ID}`,
    process.env.AZURE_CLIENT_ID,
  ],
  validateIssuer: true,
  loggingLevel: 'info',
  passReqToCallback: false,
};

passport.use(
  new BearerStrategy(options, (token, done) => {
    console.log('Decoded Azure token:', token);
    return done(null, token);
  })
);

/**
 * Middleware to verify Azure AD Bearer token
 */
const verifyToken = passport.authenticate('oauth-bearer', { session: false });

/**
 * Middleware to check if user has required roles
 */
const checkRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.roles) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const hasRole = req.user.roles.some(role => allowedRoles.includes(role));
    
    if (!hasRole) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    next();
  };
};

module.exports = { verifyToken, checkRole };
