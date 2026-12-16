import { useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import DataTable from '../components/DataTable.jsx';
import Toolbar from '../components/Toolbar.jsx';
import Modal from '../components/Modal.jsx';
import Field from '../components/Field.jsx';
import { useData } from '../data/DataContext.jsx';

const BRANCH_FILTERS = ['All', 'Sta. Mesa Branch', 'Navotas Branch', 'Quezon City Branch', 'Makati Branch'];

function DonationRecord() {
  const { donations, donors } = useData();
  const [query, setQuery] = useState('');
  const [branch, setBranch] = useState('All');
  const [openId, setOpenId] = useState(null);

  const rows = donations.filter(
    (d) =>
      (branch === 'All' || d.location === branch) &&
      `${d.id} ${d.donorName}`.toLowerCase().includes(query.toLowerCase())
  );

  const open = donations.find((d) => d.id === openId);
  const openDonor = open && donors.find((d) => d.id === open.donorId);

  const columns = [
    { key: 'id', header: 'Donation ID', strong: true },
    { key: 'donorName', header: 'Donor Name' },
    { key: 'bloodType', header: 'Blood Type', render: (d) => <span className="red-text">{d.bloodType}</span> },
    { key: 'date', header: 'Donation Date' },
    { key: 'location', header: 'Donation Location' },
    { key: 'units', header: 'Units Donated' },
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
      <PageHeader title="Donation Record" subtitle="Manage and monitor blood donation transaction." />
      <div className="page-body">
        <section className="card">
          <h2 className="section-title">Donation History</h2>
          <Toolbar
            placeholder="Search donor's name or donation ID..."
            query={query}
            onQuery={setQuery}
            filterValue={branch}
            onFilter={setBranch}
            filterOptions={BRANCH_FILTERS}
          />
          <DataTable columns={columns} rows={rows} />
        </section>
      </div>

      {open && (
        <Modal onClose={() => setOpenId(null)} label="Donation details">
          <h2 className="modal-title">Donation Details</h2>
          <p className="modal-sub">{open.id}</p>
          <hr />

          <div className="detail-grid">
            <div>
              <h3 className="modal-section" style={{ marginTop: 0 }}>Donor Information</h3>
              <div style={{ display: 'grid', gap: '0.7rem' }}>
                <Field label="Donor ID" value={open.donorId} />
                <Field label="Donor Name" value={open.donorName} />
                <Field label="Blood Type" value={open.bloodType} red />
                <Field label="Contact Number" value={open.contact} />
              </div>
            </div>
            <div>
              <h3 className="modal-section" style={{ marginTop: 0 }}>Donation Information</h3>
              <div style={{ display: 'grid', gap: '0.7rem' }}>
                <Field label="Donation Date" value={open.date} />
                <Field label="Donation Location" value={open.location} />
                <Field label="Unit Donated" value={open.units} />
                <Field label="Donation ID" value={open.id} />
              </div>
            </div>
          </div>

          <hr />
          <h3 className="modal-section" style={{ marginTop: 0 }}>Donor's Blood Donation History</h3>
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
              {(openDonor?.history ?? [open]).map((h) => (
                <tr key={h.id}>
                  <td>{h.id}</td>
                  <td>{h.date}</td>
                  <td>{h.location}</td>
                  <td>{h.units}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Modal>
      )}
    </>
  );
}

export default DonationRecord;
