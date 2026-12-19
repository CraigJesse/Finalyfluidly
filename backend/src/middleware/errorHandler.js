export function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, _req, res, _next) {
  console.error('[API Error]', err);
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'A record with that unique value already exists.' });
  }
  if (err.code === 'ECONNREFUSED' || err.code === 'ER_ACCESS_DENIED_ERROR' || err.code === 'ER_BAD_DB_ERROR') {
    return res.status(503).json({
      error: 'Database connection failed. Please make sure MySQL is running and fluidly_db is imported.',
    });
  }
  const status = err.status || 500;
  return res.status(status).json({
    error: err.message || 'An unexpected server error occurred.',
    ...(err.fields ? { fields: err.fields } : {}),
  });
}

export function createHttpError(status, message, fields) {
  const err = new Error(message);
  err.status = status;
  if (fields) err.fields = fields;
  return err;
}
