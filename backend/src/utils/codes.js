export function randomDigits(length) {
  const min = 10 ** (length - 1);
  const max = 10 ** length - 1;
  return String(Math.floor(min + Math.random() * (max - min + 1)));
}

export async function nextSequentialCode(conn, table, column, prefix, startNumber) {
  const [rows] = await conn.execute(
    `SELECT ${column} AS code FROM ${table} WHERE ${column} LIKE ? ORDER BY id DESC LIMIT 1`,
    [`${prefix}%`]
  );
  if (!rows.length) return `${prefix}${startNumber}`;
  const numeric = parseInt(String(rows[0].code).replace(prefix, ''), 10);
  const next = Number.isFinite(numeric) ? Math.max(numeric + 1, startNumber) : startNumber;
  return `${prefix}${next}`;
}

export function generateUserCode(role = 'patient') {
  const prefix = role === 'admin' ? 'AD' : role === 'donor' ? 'DR-' : 'PT-';
  return `${prefix}${randomDigits(role === 'admin' ? 9 : 5)}`;
}
