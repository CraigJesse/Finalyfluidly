import { useEffect, useRef, useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import DataTable from '../components/DataTable.jsx';
import Toolbar from '../components/Toolbar.jsx';
import { useData } from '../data/DataContext.jsx';
import { COMPATIBLE_DONORS } from '../data/mock.js';
import { getApiError } from '../lib/api.js';

const STATUS_FILTERS = ['All', 'Pending', 'Approved', 'Processing', 'Fulfilled', 'Cancelled'];

// Colored pill so the status can be read at a glance (styles are in admin.css)
function StatusBadge({ status }) {
  return <span className={`status-badge ${status.toLowerCase()}`}>{status}</span>;
}

function PatientRequests() {
  const { requests, bloodTypes, approveRequest, processRequest, fulfillRequest, markNoStock } = useData();

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [selectedId, setSelectedId] = useState(null);
  const [donorChoice, setDonorChoice] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  // Used to bring the details panel into view after the admin picks a row
  const panelRef = useRef(null);
  const picked = useRef(false);

  const count = (s) => requests.filter((r) => r.status === s).length;

  const rows = requests.filter(
    (r) =>
      (status === 'All' || r.status === status) &&
      `${r.id} ${r.patientName}`.toLowerCase().includes(query.toLowerCase())
  );

  const activeSelectedId = selectedId || requests[0]?.id || null;
  const selected = requests.find((r) => r.id === activeSelectedId);

  // Compatible donor blood types and how many units of each are on the shelf
  const matches = selected
    ? (COMPATIBLE_DONORS[selected.bloodType] || []).map((label) => {
        const t = bloodTypes.find((b) => b.label === label);
        return { label, available: t ? t.available : 0 };
      })
    : [];
  const usable = selected ? matches.filter((m) => m.available >= selected.units) : [];
  const donorType = usable.some((u) => u.label === donorChoice)
    ? donorChoice
    : (usable[0]?.label ?? '');

  // Scroll to the details panel when the admin clicks a different row
  useEffect(() => {
    if (!picked.current) return;
    panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [activeSelectedId]);

  const canAct = selected && ['Pending', 'Processing'].includes(selected.status);
  const canProcess = selected && selected.status === 'Pending';
  const canFulfill = selected && selected.status === 'Approved';

  async function runAction(fn) {
    setActionError('');
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      setActionError(getApiError(err, 'Action failed. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  const columns = [
    { key: 'id', header: 'Request ID', strong: true },
    { key: 'patientName', header: 'Patient Name' },
    { key: 'bloodType', header: 'Blood Type', render: (r) => <span className="red-text">{r.bloodType}</span> },
    { key: 'units', header: 'Units Needed' },
    { key: 'date', header: 'Request Date' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'action',
      header: 'Action',
      render: (r) =>
        r.id === activeSelectedId ? (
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

          {/* Status tabs with counts (replaces the unlabeled dropdown) */}
          <div className="status-tabs" role="tablist" aria-label="Filter requests by status">
            {STATUS_FILTERS.map((s) => (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={status === s}
                className={`status-tab${status === s ? ' active' : ''}`}
                onClick={() => setStatus(s)}
              >
                {s} <span>{s === 'All' ? requests.length : count(s)}</span>
              </button>
            ))}
          </div>

          <Toolbar
            placeholder="Search request ID or patient name..."
            query={query}
            onQuery={setQuery}
          />
          <DataTable
            columns={columns}
            rows={rows}
            rowClassName={(r) => (r.id === activeSelectedId ? 'selected' : '')}
            onRowClick={(r) => {
              picked.current = true;
              setActionError('');
              setSelectedId(r.id);
            }}
          />
        </section>

        {selected && (
          <section className="card match-panel" ref={panelRef}>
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
                  <p className="field-value">
                    <StatusBadge status={selected.status} />
                  </p>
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
                    onChange={(e) => setDonorChoice(e.target.value)}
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
                    <li key={m.label} className={m.available < selected.units ? 'short' : ''}>
                      <span>{m.label}</span>
                      <span>
                        {m.available === 0
                          ? 'No Stock'
                          : `${m.available} Available${m.available < selected.units ? ' (short)' : ''}`}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Explains why the buttons are disabled instead of leaving the admin guessing */}
              {!canAct && !canFulfill && (
                <p className="match-hint">
                  This request is already {selected.status.toLowerCase()}, so no further action is needed.
                </p>
              )}
              {canAct && usable.length === 0 && (
                <p className="match-hint warn">
                  No compatible blood type has {selected.units} unit{selected.units > 1 ? 's' : ''} in stock.
                </p>
              )}
              {actionError && <p className="match-hint warn" role="alert">{actionError}</p>}

              <div className="match-actions">
                {canProcess && (
                  <button
                    className="btn btn-light"
                    disabled={busy}
                    onClick={() => runAction(() => processRequest(selected.id))}
                  >
                    Mark Under Review
                  </button>
                )}
                {canFulfill && (
                  <button
                    className="btn btn-primary"
                    disabled={busy}
                    onClick={() => runAction(() => fulfillRequest(selected.id))}
                  >
                    Mark Fulfilled / Released
                  </button>
                )}
                <button
                  className="btn btn-outline"
                  disabled={!canAct || busy}
                  onClick={() => runAction(() => markNoStock(selected.id))}
                >
                  No Stock Available
                </button>
                <button
                  className="btn btn-primary"
                  disabled={!canAct || !donorType || busy}
                  onClick={() => runAction(() => approveRequest(selected.id, donorType))}
                >
                  Approve &amp; Release {selected.units} Unit{selected.units > 1 ? 's' : ''}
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
