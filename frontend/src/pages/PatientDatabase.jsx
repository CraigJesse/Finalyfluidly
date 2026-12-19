import { useState } from 'react';
import { IoAdd } from 'react-icons/io5';
import PageHeader from '../components/PageHeader.jsx';
import DataTable from '../components/DataTable.jsx';
import Toolbar from '../components/Toolbar.jsx';
import Modal from '../components/Modal.jsx';
import Avatar from '../components/Avatar.jsx';
import Field from '../components/Field.jsx';
import PersonForm from '../components/PersonForm.jsx';
import { useData } from '../data/DataContext.jsx';

const SEX_FILTERS = ['All', 'Female', 'Male'];

function PatientDatabase() {
  const { patients, addPatient, addPatientRequest } = useData();
  const [query, setQuery] = useState('');
  const [sex, setSex] = useState('All');
  const [openId, setOpenId] = useState(null);
  const [adding, setAdding] = useState(false);
  const [reqError, setReqError] = useState('');

  const rows = patients
    .map((p) => ({ ...p, totalRequest: p.history.length }))
    .filter(
      (p) =>
        (sex === 'All' || p.sex === sex) &&
        `${p.id} ${p.name}`.toLowerCase().includes(query.toLowerCase())
    );
  const open = patients.find((p) => p.id === openId);

  const columns = [
    { key: 'id', header: 'Patient ID', strong: true },
    { key: 'name', header: 'Patient Name' },
    { key: 'bloodType', header: 'Blood Type', render: (p) => <span className="red-text">{p.bloodType}</span> },
    { key: 'sex', header: 'Sex' },
    { key: 'contact', header: 'Contact Number' },
    { key: 'totalRequest', header: 'Total Request' },
    {
      key: 'action',
      header: 'Action',
      render: (p) => (
        <button className="row-action" onClick={() => setOpenId(p.id)}>
          View Details ›
        </button>
      ),
    },
  ];

  const pending = open ? open.history.filter((h) => h.status === 'Pending').length : 0;
  const received = open ? open.history.reduce((s, h) => s + h.unitsReceived, 0) : 0;

  return (
    <>
      <PageHeader title="Patient Database" subtitle="Manage registered patient and request history." />
      <div className="page-body">
        <section className="card">
          <h2 className="section-title">Registered Patient</h2>
          <Toolbar
            placeholder="Search patient name or patient ID..."
            query={query}
            onQuery={setQuery}
            filterValue={sex}
            onFilter={setSex}
            filterOptions={SEX_FILTERS}
          >
            <button className="btn btn-primary" onClick={() => setAdding(true)}>
              <IoAdd /> Add Patient
            </button>
          </Toolbar>
          <DataTable columns={columns} rows={rows} />
        </section>
      </div>

      {adding && <PersonForm title="Add Patient" onClose={() => setAdding(false)} onSubmit={addPatient} />}

      {open && (
        <Modal onClose={() => setOpenId(null)} label="Patient details">
          <div className="modal-head">
            <Avatar name={open.name} className="modal-avatar" />
            <div>
              <h2 className="modal-title">{open.name}</h2>
              <p className="modal-sub">{open.id}</p>
              <p className="modal-sub">{open.bloodType}</p>
            </div>
          </div>
          <hr />

          <div className="modal-stats">
            <div className="modal-stat">
              <p className="field-label">Total Request</p>
              <p className="field-value">{open.history.length}</p>
            </div>
            <div className="modal-stat">
              <p className="field-label">Pending Request</p>
              <p className="field-value">{pending}</p>
            </div>
            <div className="modal-stat">
              <p className="field-label">Units Received</p>
              <p className="field-value">{received}</p>
            </div>
          </div>

          <h3 className="modal-section">Personal Information</h3>
          <div className="detail-grid">
            <Field label="Full Name" value={open.name} />
            <Field label="Birthday" value={open.birthday} />
            <Field label="Sex" value={open.sex} />
            <Field label="Email Address" value={open.email} />
            <Field label="Blood Type" value={open.bloodType} red />
            <Field label="Contact Number" value={open.contact} />
            <Field label="Address" value={open.address} />
            <Field label="Illness History" value={open.illness} />
          </div>

          <hr />
          <div className="modal-section-row">
            <h3 className="modal-section" style={{ margin: 0 }}>Blood Request History</h3>
            <button
              className="btn btn-primary btn-sm"
              onClick={async () => {
                setReqError('');
                try {
                  await addPatientRequest(open.id, 1);
                } catch (err) {
                  setReqError(err?.response?.data?.error || 'Could not create blood request.');
                }
              }}
            >
              <IoAdd /> New Request
            </button>
          </div>
          {reqError && <p className="form-error" role="alert">{reqError}</p>}
          <table className="table">
            <thead>
              <tr>
                <th>Request ID</th>
                <th>Date</th>
                <th>Units Needed</th>
                <th>Units Received</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {open.history.map((h) => (
                <tr key={h.id}>
                  <td>{h.id}</td>
                  <td>{h.date}</td>
                  <td>{h.unitsNeeded}</td>
                  <td>{h.unitsReceived}</td>
                  <td>{h.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {open.history.length === 0 && <p className="empty-note">No requests yet.</p>}
        </Modal>
      )}
    </>
  );
}

export default PatientDatabase;
