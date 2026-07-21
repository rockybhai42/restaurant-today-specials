import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { login as loginRequest, fetchCurrentManager } from '../api/authApi.js';
import { TOKEN_STORAGE_KEY } from '../api/httpClient.js';

const AuthContext = createContext(null);

/**
 * Owns the authenticated manager's session. On mount, if a token is
 * already stored, it's validated against GET /api/auth/me so a page
 * refresh doesn't force a fresh login as long as the token is still valid.
 */
export function AuthProvider({ children }) {
  const [manager, setManager] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);

    if (!token) {
      setIsLoading(false);
      return;
    }

    fetchCurrentManager()
      .then((response) => setManager(response.data.manager))
      .catch(() => localStorage.removeItem(TOKEN_STORAGE_KEY))
      .finally(() => setIsLoading(false));
  }, []);

  const login = useCallback(async (email, password) => {
    const response = await loginRequest(email, password);
    localStorage.setItem(TOKEN_STORAGE_KEY, response.data.token);
    setManager(response.data.manager);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setManager(null);
  }, []);

  return (
    <AuthContext.Provider value={{ manager, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook for accessing the authenticated manager and login/logout actions.
 * Throws if used outside AuthProvider, catching a missing-provider
 * mistake at development time instead of a silent undefined.
 */
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }

  return context;
}
