import { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { IoArrowBack } from 'react-icons/io5';
import PageHeader from '../components/PageHeader.jsx';
import Drop from '../components/Drop.jsx';
import DataTable from '../components/DataTable.jsx';
import Toolbar from '../components/Toolbar.jsx';
import { useData } from '../data/DataContext.jsx';
import { getBagsForType } from '../data/mock.js';

const STATUS_FILTERS = ['All', 'Available', 'Pending', 'Reserved', 'Expired', 'Released'];

function BloodTypeRecord() {
  const { typeId } = useParams();
  const navigate = useNavigate();
  const { bloodTypes } = useData();

  const type = bloodTypes.find((b) => b.id === typeId);
  const bags = useMemo(() => getBagsForType(typeId), [typeId]);

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');

  if (!type) return <Navigate to="/inventory" replace />;

  const rows = bags.filter(
    (b) =>
      (status === 'All' || b.status === status) &&
      `${b.bag} ${b.donationId}`.toLowerCase().includes(query.toLowerCase())
  );

  const columns = [
    { key: 'bag', header: 'Bag Number', strong: true },
    { key: 'donationId', header: 'Donation ID' },
    { key: 'collected', header: 'Collection Date' },
    { key: 'expiry', header: 'Expiry Date' },
    { key: 'status', header: 'Status' },
  ];

  const activeUnits = type.available + type.reserved + type.expiringSoon;

  return (
    <>
      <PageHeader title={`${type.label} Blood Inventory`} />
      <div className="page-body">
        <div className="record-top">
          <Link to="/inventory" className="back-link">
            <IoArrowBack /> Back to Blood Inventory
          </Link>
          <select
            className="select"
            style={{ minWidth: 120 }}
            value={typeId}
            onChange={(e) => navigate(`/inventory/${e.target.value}`)}
            aria-label="Switch blood type"
          >
            {bloodTypes.map((b) => (
              <option key={b.id} value={b.id}>
                {b.label} ({b.name})
              </option>
            ))}
          </select>
        </div>

        <section className="card record-summary">
          <div className="record-type">
            <Drop label={type.label} size={64} className="big-drop" />
            <div>
              <h3>{type.name}</h3>
              <p>{activeUnits} active units</p>
            </div>
          </div>
          <div className="mini-stat">
            <p className="stat-label">Available</p>
            <p className="stat-value">{type.available}</p>
          </div>
          <div className="mini-stat">
            <p className="stat-label">Reserved</p>
            <p className="stat-value">{type.reserved}</p>
          </div>
          <div className="mini-stat">
            <p className="stat-label">Expiring Soon</p>
            <p className="stat-value">{type.expiringSoon}</p>
          </div>
          <div className="mini-stat">
            <p className="stat-label">Expired</p>
            <p className="stat-value">{type.expired}</p>
          </div>
        </section>

        <section className="card">
          <h2 className="section-title">Blood Units Record</h2>
          <Toolbar
            placeholder="Search bag number or donation ID..."
            query={query}
            onQuery={setQuery}
            filterValue={status}
            onFilter={setStatus}
            filterOptions={STATUS_FILTERS}
          />
          <DataTable columns={columns} rows={rows} rowKey="bag" />
        </section>
      </div>
    </>
  );
}

export default BloodTypeRecord;
