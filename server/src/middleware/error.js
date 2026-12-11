module.exports = (err, req, res, next) => {
  let status = err.statusCode || err.status || err.http_code || 500;
  let message = err.message || err.error?.message;

  if (err.name === 'MulterError') status = 400;
  if (err.name === 'ValidationError') status = 400;
  if (err.name === 'CastError') { status = 400; message = 'Invalid ID'; }
  if (err.code === 11000) { status = 409; message = 'This record already exists'; }

  if (status === 500) {
    console.error(err);
    message = 'Something went wrong';
  }

  res.status(status).json({ success: false, message, details: err.details });
};
