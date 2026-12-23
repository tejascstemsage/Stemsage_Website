import { createContext, useCallback, useContext, useState, useEffect } from 'react';
import { getApiBase } from '../services/apiClient';

const API_URL = getApiBase();

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const storedUser = localStorage.getItem('stemsage_user');
      return storedUser ? JSON.parse(storedUser) : null;
    } catch (e) {
      console.error('Failed to parse stored user profile:', e);
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem('stemsage_token') || null;
  });

  // Automatically refresh authoritative user profile from MongoDB via GET /api/auth/me
  useEffect(() => {
    if (!token) return;
    let isMounted = true;
    const fetchMe = async () => {
      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data?.user && isMounted) {
            setUser(data.data.user);
            localStorage.setItem('stemsage_user', JSON.stringify(data.data.user));
          }
        } else if (response.status === 401 && isMounted) {
          // the login has expired, or the password was changed on another device
          setToken(null);
          setUser(null);
          localStorage.removeItem('stemsage_token');
          localStorage.removeItem('stemsage_user');
        }
      } catch (err) {
        console.error('Failed to refresh user profile from server:', err);
      }
    };
    fetchMe();
    return () => {
      isMounted = false;
    };
  }, [token]);

  // These keep the same identity between renders. Pages use them in effects, and a new
  // function on every render made the Profile page reload its data forever.
  const login = useCallback(async (newToken, newUser) => {
    setToken(newToken);
    localStorage.setItem('stemsage_token', newToken);

    if (newUser) {
      setUser(newUser);
      localStorage.setItem('stemsage_user', JSON.stringify(newUser));
    }

    // Fetch final authoritative user profile from GET /api/auth/me
    try {
      const response = await fetch(`${API_URL}/auth/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${newToken}`,
          'Content-Type': 'application/json',
        },
      });
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data?.user) {
          setUser(data.data.user);
          localStorage.setItem('stemsage_user', JSON.stringify(data.data.user));
          return data.data.user;
        }
      }
    } catch (err) {
      console.error('Failed to fetch authoritative user on login:', err);
    }
    return newUser;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('stemsage_token');
    localStorage.removeItem('stemsage_user');
  }, []);

  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('stemsage_user', JSON.stringify(updatedUser));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
