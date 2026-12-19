import { useAuth } from '../auth/AuthContext.jsx';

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
        <div className="user-avatar" aria-hidden="true" />
        <div>
          <p className="user-name">{user?.fullName || 'Administrator'}</p>
          <p className="user-role">{user?.role === 'admin' ? 'Administrator' : user?.role || 'Staff'}</p>
        </div>
      </div>
    </header>
  );
}

export default PageHeader;
