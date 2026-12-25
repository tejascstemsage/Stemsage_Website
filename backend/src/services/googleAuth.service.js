const { OAuth2Client } = require('google-auth-library');

const client = new OAuth2Client();

/* The public ID of our Google login, or null when it is not set up. */
const googleClientId = () => {
  const id = (process.env.GOOGLE_CLIENT_ID || '').trim();
  return /^[\w-]+\.apps\.googleusercontent\.com$/.test(id) ? id : null;
};

/**
 * Verifies a Google ID token and returns verified payload data.
 * @param {string} idToken - The Google ID token received from frontend.
 * @returns {Promise<Object>} Verified payload containing sub, email, email_verified, name, picture.
 */
const verifyGoogleToken = async (idToken) => {
  if (!idToken) {
    throw new Error('Google ID token is required.');
  }

  // without our own ID, Google would also accept logins made for other websites
  const clientId = googleClientId();
  if (!clientId) {
    throw new Error('GOOGLE_CLIENT_ID is not configured.');
  }

  const ticket = await client.verifyIdToken({
    idToken,
    audience: clientId
  });

  const payload = ticket.getPayload();

  if (!payload) {
    throw new Error('Invalid token payload.');
  }

  return {
    sub: payload.sub,
    email: payload.email,
    email_verified: payload.email_verified,
    name: payload.name,
    picture: payload.picture
  };
};

module.exports = {
  verifyGoogleToken,
  googleClientId
};
