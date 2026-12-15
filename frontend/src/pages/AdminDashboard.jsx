import React, { useState } from 'react';
import '../styles/AdminDashboard.css';

// Sample data. Replace with API responses when connecting the backend.
const navigation = ['Overview', 'Blood Inventory', 'Patient Requests',
  'Donation Record', 'Donor Database', 'Patient Database'];
const bloodStock = [['A+', 24], ['A-', 8], ['B+', 18], ['B-', 4],
  ['O+', 32], ['O-', 6], ['AB+', 12], ['AB-', 2]];
const requestStatuses = [['Fulfilled', 55, '#b9e8b7'], ['Pending', 20, '#f3eab1'],
  ['Processing', 10, '#f6b9bd'], ['Cancelled', 5, '#d5d5d5']];
const summaryCards = [['Available Blood Units', 100], ['Donation this Month', 50],
  ['Pending Request', 20], ['Fulfilled Request', 55]];
const patientRequests = Array.from({ length: 5 }, (_, index) => ({
  id: `REQ-${String(index + 1).padStart(3, '0')}`,
  units: [2, 1, 3, 2, 4][index],
  date: 'Dec 15, 2026',
  status: requestStatuses[index % 4][0],
}));

function BloodDrop() {
  return (
    <svg viewBox="0 0 32 40" fill="currentColor" aria-hidden="true">
      <path d="M16 1C12 8 2 18 2 25a14 14 0 0 0 28 0C30 18 20 8 16 1Z" />
    </svg>
  );
}

function Sidebar({ activePage, onNavigate }) {
  return (
    <aside>
      <div className="brand">
        <BloodDrop />
        <div><strong>Fluidly</strong><small>ADMIN PORTAL</small></div>
      </div>
      <nav>
        {navigation.map((page) => (
          <button key={page} className={activePage === page ? 'active' : ''}
            onClick={() => onNavigate(page)}>
            {page}
          </button>
        ))}
      </nav>
    </aside>
  );
}

function DashboardHeader({ activePage }) {
  return (
    <header>
      <div>
        <h1>{activePage === 'Overview' ? 'Dashboard Overview' : activePage}</h1>
        <small>Blood Donation and Matching System</small>
      </div>
      <div className="profile">
        <span className="avatar" />
        <div><strong>Juan Dela Cruz</strong><small>Administrator</small></div>
      </div>
    </header>
  );
}

function SummaryCards() {
  return (
    <div className="metrics">
      {summaryCards.map(([label, value]) => (
        <section className="metric" key={label}>
          <div>{label}<span className="mini"><BloodDrop /></span></div>
          <strong>{value}</strong>
        </section>
      ))}
    </div>
  );
}

function BloodStockChart() {
  const baseline = 145;
  const scale = 3;
  return (
    <section className="panel">
      <h3>Blood Stock Overview</h3>
      <small>Available units per blood type</small>
      <div className="chart">
        <svg viewBox="0 0 520 175" role="img" aria-label="Blood stock by blood type">
          {[0, 10, 20, 30, 40].map((tick) => (
            <g key={tick}>
              <text x="24" y={baseline - tick * scale + 3} textAnchor="end" className="axis">{tick}</text>
              <line x1="34" x2="515" y1={baseline - tick * scale}
                y2={baseline - tick * scale} stroke="#f1f1f1" />
            </g>
          ))}
          {bloodStock.map(([type, units], index) => {
            const x = 49 + index * 60;
            const height = units * scale;
            return (
              <g key={type}>
                <rect x={x} y={baseline - height} width="30" height={height}
                  rx="2" fill={units <= 4 ? '#d50000' : '#100b62'} />
                <text x={x + 15} y={baseline - height - 6} textAnchor="middle" className="value">{units}</text>
                <text x={x + 15} y="164" textAnchor="middle" className="axis">{type}</text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}

function RequestStatus() {
  const requestStatuses = [
    { label: 'Fulfilled', count: 55, color: '#86c995' },
    { label: 'Pending', count: 20, color: '#e9d77a' },
    { label: 'Processing', count: 10, color: '#ed9b9b' },
    { label: 'Cancelled', count: 5, color: '#d1d5db' },
  ];

  // Calculate total requests
  const total = requestStatuses.reduce(
    (sum, status) => sum + status.count,
    0
  );

  // Generate donut chart segments
  let currentPercentage = 0;

  const chartSegments = requestStatuses.map((status) => {
    const start = currentPercentage;
    currentPercentage += (status.count / total) * 100;

    return `${status.color} ${start}% ${currentPercentage}%`;
  });

  return (
    <section className="request-status-card">
      <div className="request-status-header">
        <h3>Request Status</h3>
      </div>

      {/* Donut chart */}
      <div
        className="request-donut"
        style={{
          background: total
            ? `conic-gradient(${chartSegments.join(', ')})`
            : '#d1d5db',
        }}
      >
        <div className="request-donut-center">
          <strong>{total}</strong>
          <span>Total Requests</span>
        </div>
      </div>

      {/* Chart legend */}
      <div className="request-status-legend">
        {requestStatuses.map((status) => (
          <div className="request-status-row" key={status.label}>
            <span
              className="request-status-dot"
              style={{ backgroundColor: status.color }}
            />

            <span className="request-status-label">
              {status.label}
            </span>

            <span className="request-status-percentage">
              {total
                ? ((status.count / total) * 100).toFixed(1)
                : 0}%
            </span>

            <strong>{status.count}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

function RequestTable() {
  return (
    <table>
      <thead><tr><th>Request ID</th><th>Units</th><th>Date Requested</th><th>Status</th></tr></thead>
      <tbody>
        {patientRequests.map((request) => (
          <tr key={request.id}>
            <td>{request.id}</td><td>{request.units}</td>
            <td>{request.date}</td><td>{request.status}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function RecentRequests({ onNavigate }) {
  return (
    <section className="panel">
      <div className="section-head">
        <h3>Recent Patient Request</h3>
        <button className="link" onClick={() => onNavigate('Patient Requests')}>View all</button>
      </div>
      <RequestTable />
    </section>
  );
}

function LowStockAlerts({ onNavigate }) {
  return (
    <section className="panel alerts">
      <h3>Low Stock Alerts</h3>
      {[['AB-', 2], ['O-', 1]].map(([type, units]) => (
        <div className="alert" key={type}>
          <div><strong>{type}</strong><small>Low stock</small></div>
          <b>{units} {units === 1 ? 'unit' : 'units'}</b>
        </div>
      ))}
      <button className="link" onClick={() => onNavigate('Blood Inventory')}>View Blood Inventory</button>
    </section>
  );
}

function ModulePage({ activePage, onNavigate }) {
  return (
    <section className="panel">
      <div className="section-head">
        <h3>{activePage}</h3>
        <button className="link" onClick={() => onNavigate('Overview')}>Back to overview</button>
      </div>
      {activePage === 'Patient Requests' ? <RequestTable /> : activePage === 'Blood Inventory' ? (
        <table>
          <thead><tr><th>Blood Type</th><th>Available Units</th></tr></thead>
          <tbody>{bloodStock.map(([type, units]) => (
            <tr key={type}><td>{type}</td><td>{units}</td></tr>
          ))}</tbody>
        </table>
      ) : <p className="placeholder">This module is ready for integration with your database.</p>}
    </section>
  );
}

export default function AdminDashboard() {
  const [activePage, setActivePage] = useState('Overview');

  return (
    <div className="app">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      <main>
        <DashboardHeader activePage={activePage} />

        <div className="content">
          {activePage === 'Overview' ? (
            <>
              <h2>Welcome back, Administrator!</h2>

              <SummaryCards />

              <div className="dashboard">
                <BloodStockChart />
                <RequestStatus />
                <RecentRequests onNavigate={setActivePage} />
                <LowStockAlerts onNavigate={setActivePage} />
              </div>
            </>
          ) : (
            <ModulePage
              activePage={activePage}
              onNavigate={setActivePage}
            />
          )}
        </div>
      </main>
    </div>
  );
}