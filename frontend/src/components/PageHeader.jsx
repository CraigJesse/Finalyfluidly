import { useAuth } from '../auth/AuthContext.jsx';
import Avatar from './Avatar.jsx';

/* White top bar: page title + subtitle on the left, admin user on the right */
function PageHeader({ title, subtitle = 'Blood Donation and Matching System' }) {
  const { user } = useAuth();
  return (
    <header className="page-header">
      <div>
        <h1 className="page-title">{title}</h1>
        <p className="page-subtitle">{subtitle}</p>
      </div>
      <div className="user-chip">
        <Avatar name={user?.fullName || 'Administrator'} className="user-avatar" />
        <div>
          <p className="user-name">{user?.fullName || 'Administrator'}</p>
          <p className="user-role">{user?.role === 'admin' ? 'Administrator' : user?.role || 'Staff'}</p>
        </div>
      </div>
    </header>
  );
}

export default PageHeader;
