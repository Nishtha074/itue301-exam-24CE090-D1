const errorHandler = (err, req, res, next) => {
  // Log error for backend debug
  console.error('Unhandled Error:', err.stack || err);

  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Something went wrong'
  });
};

module.exports = errorHandler;
