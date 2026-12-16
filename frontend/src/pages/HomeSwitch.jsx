import Home from './Home';
import DonorDashboard from './DonorDashboard';
import RequesterDashboard from './RequesterDashboard';

// Mock login until AuthContext exists.
// null = logged out (landing page), 'donor', or 'requester'
const mockRole = 'requester';

function HomeSwitch() {
  if (mockRole === 'donor') return <DonorDashboard />;
  if (mockRole === 'requester') return <RequesterDashboard />;
  return <Home />;
}

export default HomeSwitch;