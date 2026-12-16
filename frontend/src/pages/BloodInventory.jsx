import { Link } from 'react-router-dom';
import { IoArrowForward } from 'react-icons/io5';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import Drop from '../components/Drop.jsx';
import DataTable from '../components/DataTable.jsx';
import { useData } from '../data/DataContext.jsx';

function BloodInventory() {
  const { bloodTypes } = useData();

  const sum = (key) => bloodTypes.reduce((s, b) => s + b[key], 0);
  const withTotal = bloodTypes.map((b) => ({
    ...b,
    total: b.available + b.reserved + b.expiringSoon,
  }));

  const columns = [
    {
      key: 'type',
      header: 'Blood Type',
      render: (b) => (
        <>
          <span className="type-badge">{b.label}</span>
          {b.name}
        </>
      ),
    },
    { key: 'total', header: 'Total Active Units', strong: true },
    { key: 'available', header: 'Available' },
    { key: 'reserved', header: 'Reserved' },
    { key: 'expiringSoon', header: 'Expiring Soon' },
    {
      key: 'action',
      header: 'Action',
      render: (b) => (
        <Link to={`/admin/inventory/${b.id}`} className="btn btn-light btn-sm">
          View Units <IoArrowForward />
        </Link>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Blood Inventory" />
      <div className="page-body">
        <h2 className="section-title">Inventory Overview</h2>
        <div className="stat-grid" style={{ marginTop: '-0.75rem' }}>
          <StatCard label="Available Blood Units" value={sum('available')} />
          <StatCard label="Reserved Units" value={sum('reserved')} />
          <StatCard label="Expiring Soon" value={sum('expiringSoon')} />
          <StatCard label="Expired Units" value={sum('expired')} />
        </div>

        <div>
          <div className="section-row">
            <h2 className="section-title">Blood Type Availability</h2>
            <span className="section-note">Available units per blood type</span>
          </div>
          <div className="tile-row">
            {bloodTypes.map((b) => (
              <Link to={`/admin/inventory/${b.id}`} className="tile" key={b.id}>
                <Drop label={b.label} />
                <span className="tile-value">{b.available}</span>
                <span className="tile-unit">units</span>
              </Link>
            ))}
          </div>
        </div>

        <section className="card">
          <h2 className="section-title">Blood Type Inventory</h2>
          <p className="section-note" style={{ marginBottom: '0.75rem' }}>
            View blood stock availability and manage individual units.
          </p>
          <DataTable columns={columns} rows={withTotal} paginate={false} />
        </section>
      </div>
    </>
  );
}

export default BloodInventory;
