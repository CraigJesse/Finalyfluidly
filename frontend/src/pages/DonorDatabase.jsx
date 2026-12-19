import { useState } from 'react';
import { IoAdd } from 'react-icons/io5';
import PageHeader from '../components/PageHeader.jsx';
import DataTable from '../components/DataTable.jsx';
import Toolbar from '../components/Toolbar.jsx';
import Modal from '../components/Modal.jsx';
import Avatar from '../components/Avatar.jsx';
import Field from '../components/Field.jsx';
import PersonForm from '../components/PersonForm.jsx';
import RecordDonationModal from '../components/RecordDonationModal.jsx';
import { useData } from '../data/DataContext.jsx';

const SEX_FILTERS = ['All', 'Female', 'Male'];

function DonorDatabase() {
  const { donors, addDonor, recordDonation } = useData();
  const [query, setQuery] = useState('');
  const [sex, setSex] = useState('All');
  const [openId, setOpenId] = useState(null);
  const [adding, setAdding] = useState(false);
  const [recording, setRecording] = useState(false);

  const rows = donors.filter(
    (d) =>
      (sex === 'All' || d.sex === sex) &&
      `${d.id} ${d.name}`.toLowerCase().includes(query.toLowerCase())
  );
  const open = donors.find((d) => d.id === openId);

  const columns = [
    { key: 'id', header: 'Donor ID', strong: true },
    { key: 'name', header: 'Donor Name' },
    { key: 'bloodType', header: 'Blood Type', render: (d) => <span className="red-text">{d.bloodType}</span> },
    { key: 'sex', header: 'Sex' },
    { key: 'totalDonations', header: 'Total Donations' },
    { key: 'lastDonation', header: 'Last Donation' },
    {
      key: 'action',
      header: 'Action',
      render: (d) => (
        <button className="row-action" onClick={() => setOpenId(d.id)}>
          View Details ›
        </button>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Donor Database" subtitle="Manage registered donor, donation history, and credit score" />
      <div className="page-body">
        <section className="card">
          <h2 className="section-title">Registered Donors</h2>
          <Toolbar
            placeholder="Search donor name or donor ID..."
            query={query}
            onQuery={setQuery}
            filterValue={sex}
            onFilter={setSex}
            filterOptions={SEX_FILTERS}
          >
            <button className="btn btn-primary" onClick={() => setAdding(true)}>
              <IoAdd /> Add Donor
            </button>
          </Toolbar>
          <DataTable columns={columns} rows={rows} />
        </section>
      </div>

      {adding && <PersonForm title="Add Donor" onClose={() => setAdding(false)} onSubmit={addDonor} />}

      {open && (
        <Modal
          onClose={() => {
            setRecording(false);
            setOpenId(null);
          }}
          label="Donor details"
        >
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
              <p className="field-label">Total Donations</p>
              <p className="field-value">{open.totalDonations}</p>
            </div>
            <div className="modal-stat">
              <p className="field-label">Available Credits</p>
              <p className="field-value">{open.credits}</p>
            </div>
            <div className="modal-stat">
              <p className="field-label">Last Donation</p>
              <p className="field-value">{open.lastDonation}</p>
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
          </div>

          <hr />
          <div className="modal-section-row">
            <h3 className="modal-section" style={{ margin: 0 }}>Donation History</h3>
            <button className="btn btn-primary btn-sm" onClick={() => setRecording(true)}>
              <IoAdd /> Record Donation
            </button>
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>Donation ID</th>
                <th>Donation Date</th>
                <th>Donation Location</th>
                <th>Unit Donated</th>
              </tr>
            </thead>
            <tbody>
              {open.history.map((h) => (
                <tr key={h.id}>
                  <td>{h.id}</td>
                  <td>{h.date}</td>
                  <td>{h.location}</td>
                  <td>{h.units}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {open.history.length === 0 && <p className="empty-note">No donations recorded yet.</p>}
        </Modal>
      )}

      {open && recording && (
        <RecordDonationModal
          donor={open}
          onClose={() => setRecording(false)}
          onSubmit={(details) => recordDonation(open.id, details)}
        />
      )}
    </>
  );
}

export default DonorDatabase;
