import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import { LOGIN_PATH, getHomePathForRole } from './paths.js';

/**
 * Protects routes that require authentication and optionally specific roles.
 * - Signed-out users are redirected to /login with the original destination.
 * - Signed-in users without an allowed role are redirected to their home portal.
 */
function RequireAuth({ children, roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ padding: '4rem 1rem', textAlign: 'center', fontStyle: 'italic' }}>
        Checking your session...
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to={LOGIN_PATH}
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  if (roles && roles.length > 0 && !roles.includes(user.role)) {
    return <Navigate to={getHomePathForRole(user.role)} replace />;
  }

  return children;
}

export default RequireAuth;
