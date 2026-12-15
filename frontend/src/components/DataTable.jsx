import { useEffect, useState } from 'react';

/* ------------------------------------------------------------------
   DATA TABLE with "Rows per page" pagination

   columns: [{ key, header, render?(row), strong? }]
   rowClassName?(row): extra class for a row
   onRowClick?(row): makes rows clickable
------------------------------------------------------------------- */

function DataTable({
  columns,
  rows,
  rowKey = 'id',
  rowClassName,
  onRowClick,
  initialPageSize = 25,
  paginate = true,
}) {
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [page, setPage] = useState(0);

  // Go back to page 1 when the data changes (e.g. after searching)
  useEffect(() => {
    setPage(0);
  }, [rows.length, pageSize]);

  const total = rows.length;
  const start = paginate ? page * pageSize : 0;
  const end = paginate ? Math.min(start + pageSize, total) : total;
  const visible = rows.slice(start, end);

  return (
    <>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key}>{c.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr
                key={row[rowKey]}
                className={`${onRowClick ? 'clickable ' : ''}${rowClassName ? rowClassName(row) : ''}`}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
              >
                {columns.map((c) => (
                  <td key={c.key} className={c.strong ? 'strong' : ''}>
                    {c.render ? c.render(row) : row[c.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {total === 0 && <p className="empty-note">No records found.</p>}

      {paginate && total > 0 && (
        <div className="pager">
          <label>
            Rows per page:{' '}
            <select value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))}>
              {[10, 25, 50].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <span>
            {start + 1}–{end} of {total}
          </span>
          <span>
            <button onClick={() => setPage((p) => p - 1)} disabled={page === 0} aria-label="Previous page">
              ‹
            </button>
            <button onClick={() => setPage((p) => p + 1)} disabled={end >= total} aria-label="Next page">
              ›
            </button>
          </span>
        </div>
      )}
    </>
  );
}

export default DataTable;
