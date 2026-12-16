import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import DataTable from '../components/DataTable.jsx';
import Toolbar from '../components/Toolbar.jsx';
import { useData } from '../data/DataContext.jsx';
import { COMPATIBLE_DONORS } from '../data/mock.js';

const STATUS_FILTERS = ['All', 'Pending', 'Approved', 'Processing', 'Fulfilled', 'Cancelled'];

function PatientRequests() {
  const { requests, bloodTypes, approveRequest, markNoStock } = useData();

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [selectedId, setSelectedId] = useState(requests[0]?.id);
  const [donorType, setDonorType] = useState('');

  const count = (s) => requests.filter((r) => r.status === s).length;

  const rows = requests.filter(
    (r) =>
      (status === 'All' || r.status === status) &&
      `${r.id} ${r.patientName}`.toLowerCase().includes(query.toLowerCase())
  );

  const selected = requests.find((r) => r.id === selectedId);

  // Compatible donor blood types and how many units of each are on the shelf
  const matches = selected
    ? COMPATIBLE_DONORS[selected.bloodType].map((label) => {
        const t = bloodTypes.find((b) => b.label === label);
        return { label, available: t ? t.available : 0 };
      })
    : [];
  const usable = selected ? matches.filter((m) => m.available >= selected.units) : [];

  // Pick the first usable match whenever the selected request changes
  useEffect(() => {
    setDonorType(usable[0]?.label ?? '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, requests]);

  const canAct = selected && ['Pending', 'Processing'].includes(selected.status);

  const columns = [
    { key: 'id', header: 'Request ID', strong: true },
    { key: 'patientName', header: 'Patient Name' },
    { key: 'bloodType', header: 'Blood Type', render: (r) => <span className="red-text">{r.bloodType}</span> },
    { key: 'units', header: 'Units Needed' },
    { key: 'date', header: 'Request Date' },
    {
      key: 'action',
      header: 'Status',
      render: (r) =>
        r.id === selectedId ? (
          'Selected'
        ) : (
          <span className="row-action">View Details ›</span>
        ),
    },
  ];

  return (
    <>
      <PageHeader title="Patient Request" subtitle="Manage, review, and fulfill blood request." />
      <div className="page-body">
        <div className="stat-grid">
          <StatCard label="Pending Requests" value={count('Pending')} />
          <StatCard label="Approved Requests" value={count('Approved')} />
          <StatCard label="In-Process Request" value={count('Processing')} />
          <StatCard label="Fulfilled Requests" value={count('Fulfilled')} />
        </div>

        <section className="card">
          <h2 className="section-title">Patient Blood Request</h2>
          <Toolbar
            placeholder="Search request ID or patient name..."
            query={query}
            onQuery={setQuery}
            filterValue={status}
            onFilter={setStatus}
            filterOptions={STATUS_FILTERS}
          />
          <DataTable
            columns={columns}
            rows={rows}
            rowClassName={(r) => (r.id === selectedId ? 'selected' : '')}
            onRowClick={(r) => setSelectedId(r.id)}
          />
        </section>

        {selected && (
          <section className="card match-panel">
            <div>
              <h2 className="section-title">Request Details</h2>
              <p className="page-subtitle">{selected.id}</p>
              <div className="detail-grid">
                <div>
                  <p className="field-label">Patient Name</p>
                  <p className="field-value">{selected.patientName}</p>
                </div>
                <div>
                  <p className="field-label">Blood Type</p>
                  <p className="field-value">{selected.bloodType}</p>
                </div>
                <div>
                  <p className="field-label">Units Needed</p>
                  <p className="field-value">{selected.units}</p>
                </div>
                <div>
                  <p className="field-label">Request Date</p>
                  <p className="field-value">{selected.date}</p>
                </div>
                <div>
                  <p className="field-label">Status</p>
                  <p className="field-value">{selected.status}</p>
                </div>
              </div>
            </div>

            <div className="divider">
              <h2 className="section-title">Blood Availability &amp; Matching</h2>
              <div className="match-body">
                <div>
                  <p className="field-label">Required Units</p>
                  <p className="stat-value" style={{ fontSize: '1.4rem' }}>
                    {selected.units}
                  </p>
                </div>
                <div>
                  <p className="field-label">Potential Blood Matches</p>
                  <select
                    className="select"
                    value={donorType}
                    onChange={(e) => setDonorType(e.target.value)}
                    disabled={usable.length === 0}
                    aria-label="Potential blood matches"
                  >
                    {usable.length === 0 && <option value="">No Stock</option>}
                    {usable.map((m) => (
                      <option key={m.label} value={m.label}>
                        {m.label} ({m.available} available)
                      </option>
                    ))}
                  </select>
                </div>
                <ul className="match-stock">
                  {matches.map((m) => (
                    <li key={m.label}>
                      <span>{m.label}</span>
                      <span>{m.available === 0 ? 'No Stock' : `${m.available} Available`}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="match-actions">
                <button
                  className="btn btn-outline"
                  disabled={!canAct}
                  onClick={() => markNoStock(selected.id)}
                >
                  No Stock Available
                </button>
                <button
                  className="btn btn-primary"
                  disabled={!canAct || !donorType}
                  onClick={() => approveRequest(selected.id, donorType)}
                >
                  Approve &amp; Release Unit
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </>
  );
}

export default PatientRequests;
