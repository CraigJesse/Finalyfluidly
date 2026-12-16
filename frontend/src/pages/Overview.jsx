import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import DataTable from '../components/DataTable.jsx';
import { useData } from '../data/DataContext.jsx';
import { LOW_STOCK_THRESHOLD } from '../data/mock.js';

const STATUS_ORDER = ['Fulfilled', 'Pending', 'Processing', 'Approved', 'Cancelled'];

function Overview() {
  const { bloodTypes, requests, donations } = useData();

  const totalAvailable = bloodTypes.reduce((sum, b) => sum + b.available, 0);
  const donationsThisMonth = donations.filter((d) => d.date.startsWith('Dec.')).length;
  const count = (status) => requests.filter((r) => r.status === status).length;

  const maxUnits = Math.max(...bloodTypes.map((b) => b.available), 1);
  const axisMax = Math.ceil(maxUnits / 10) * 10;
  const axisTicks = [0, 1, 2, 3, 4].map((i) => (axisMax / 4) * i);

  const lowStock = bloodTypes.filter((b) => b.available < LOW_STOCK_THRESHOLD);

  const recentColumns = [
    { key: 'id', header: 'Request ID' },
    { key: 'units', header: 'Units' },
    { key: 'date', header: 'Date Requested' },
    { key: 'status', header: 'Status' },
  ];

  return (
    <>
      <PageHeader title="Dashboard Overview" />
      <div className="page-body">
        <p className="welcome">Welcome back, Administrator!</p>

        <div className="stat-grid">
          <StatCard label="Available Blood Units" value={totalAvailable} />
          <StatCard label="Donation this Month" value={donationsThisMonth} />
          <StatCard label="Pending Request" value={count('Pending')} />
          <StatCard label="Fulfilled Request" value={count('Fulfilled')} />
        </div>

        <div className="two-col">
          <section className="card">
            <h2 className="section-title">Blood Stock Overview</h2>
            <p className="section-note">Available units per blood type</p>
            <div className="bar-chart">
              <div className="bar-axis" aria-hidden="true">
                {axisTicks.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
              <div className="bar-plot" role="img" aria-label="Available units per blood type">
                {bloodTypes.map((b) => (
                  <div className="bar-col" key={b.id}>
                    <div className="bar-track">
                      <span className="bar-value">{b.available}</span>
                      <div
                        className={`bar${b.available < LOW_STOCK_THRESHOLD ? ' low' : ''}`}
                        style={{ height: `${(b.available / axisMax) * 100}%` }}
                      />
                    </div>
                    <span className="bar-label">{b.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="card">
            <div className="status-head">
              <h2 className="section-title">Request Status</h2>
              <span className="status-total">{requests.length}</span>
            </div>
            <ul className="status-list">
              {STATUS_ORDER.map((s) => (
                <li key={s}>
                  <span>
                    <span className={`dot ${s.toLowerCase()}`} />
                    {s}
                  </span>
                  <b>{count(s)}</b>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="two-col">
          <section className="card">
            <div className="section-row">
              <h2 className="section-title">Recent Patient Request</h2>
              <Link to="/admin/requests" className="link-red" style={{ margin: 0 }}>
                View all
              </Link>
            </div>
            <DataTable columns={recentColumns} rows={requests.slice(0, 5)} paginate={false} />
          </section>

          <section className="card">
            <h2 className="section-title">Low Stock Alerts</h2>
            <div className="alert-list">
              {lowStock.length === 0 && <p className="empty-note">All blood types are well stocked.</p>}
              {lowStock.map((b) => (
                <div className="alert-item" key={b.id}>
                  <div>
                    <span className="alert-type">{b.label}</span>
                    <small>Low stock</small>
                  </div>
                  <span className="alert-units">
                    {b.available} {b.available === 1 ? 'unit' : 'units'}
                  </span>
                </div>
              ))}
            </div>
            <Link to="/admin/inventory" className="link-red">
              View Blood Inventory
            </Link>
          </section>
        </div>
      </div>
    </>
  );
}

export default Overview;
