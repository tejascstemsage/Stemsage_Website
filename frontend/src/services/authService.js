import { apiFetch, getApiBase } from './apiClient';

const API_URL = getApiBase();

/**
 * Authenticates user via backend Google Auth endpoint.
 * @param {string} credential - Google ID token.
 * @returns {Promise<Object>} Backend response data containing token and user info.
 */
export const googleAuthenticate = async (credential) => {
  try {
    const response = await fetch(`${API_URL}/auth/google`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ credential }),
    });

    const data = await response.json();

    if (!response.ok) {
      let errorMessage = data.message;

      if (response.status === 401) {
        errorMessage = 'Google authentication failed. Please try again.';
      } else if (response.status === 409) {
        errorMessage =
          'An account with this email already exists. Please sign in using your existing login method.';
      } else if (response.status === 403) {
        errorMessage = data.message || 'This account is inactive.';
      } else if (response.status === 400) {
        errorMessage = data.message || 'Google credential is required.';
      }

      const error = new Error(errorMessage);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (error) {
    if (error.status) {
      throw error;
    }
    const networkError = new Error('Unable to connect to the server. Please try again.');
    networkError.status = 0;
    throw networkError;
  }
};


/* Email and password accounts. Errors carry .message (safe to show), .status and .data.code. */
const post = async (path, body) => {
  try {
    return await apiFetch(`/auth/${path}`, { method: 'POST', body: JSON.stringify(body) });
  } catch (error) {
    if (error.status) throw error;
    throw Object.assign(new Error('We could not reach the server. Please check your internet and try again.'), { status: 0 });
  }
};
export const register = (name, email, password) => post('register', { name, email, password });
export const loginWithEmail = (email, password) => post('login', { email, password });
export const verifyEmail = (token) => post('verify-email', { token });
export const resendVerification = (email) => post('resend-verification', { email });
export const forgotPassword = (email) => post('forgot-password', { email });
export const resetPassword = (token, password) => post('reset-password', { token, password });

/**
 * The public Google Client ID, or null when Google login is not set up
 * @returns {Promise<string|null>}
 */
export const getGoogleClientId = async () => (await apiFetch('/auth/google')).data?.clientId ?? null;
