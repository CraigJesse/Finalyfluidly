import { IoSearch } from 'react-icons/io5';

/* Search box + filter dropdown (+ optional action button on the right) */
function Toolbar({
  placeholder,
  query,
  onQuery,
  filterValue,
  onFilter,
  filterOptions = [],
  children,
}) {
  return (
    <div className="toolbar">
      <label className="search">
        <IoSearch aria-hidden="true" />
        <input
          type="search"
          placeholder={placeholder}
          value={query}
          onChange={(e) => onQuery(e.target.value)}
        />
      </label>
      {filterOptions.length > 0 && (
        <select className="select" value={filterValue} onChange={(e) => onFilter(e.target.value)}>
          {filterOptions.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      )}
      <span className="spacer" />
      {children}
    </div>
  );
}

export default Toolbar;
