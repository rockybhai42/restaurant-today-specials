import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

/**
 * Renders its children only for an authenticated manager; otherwise
 * redirects to /login. Renders nothing while the initial session-restore
 * check is still in flight, to avoid a flash of the login page for users
 * who are actually already logged in.
 */
export function ProtectedRoute({ children }) {
  const { manager, isLoading } = useAuth();

  if (isLoading) return null;
  if (!manager) return <Navigate to="/login" replace />;

  return children;
}
