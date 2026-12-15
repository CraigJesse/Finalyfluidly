import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import { LOGIN_PATH } from './paths.js';

/* Wrap any route that needs a signed-in admin. Others are sent to /login. */
function RequireAuth({ children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return <Navigate to={LOGIN_PATH} replace state={{ from: location.pathname }} />;
  return children;
}

export default RequireAuth;
