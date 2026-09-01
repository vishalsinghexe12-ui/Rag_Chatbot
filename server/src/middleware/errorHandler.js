const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let errorCode = err.code || 'INTERNAL_SERVER_ERROR';
  let message = err.message || 'An unexpected error occurred';

  // Handle Multer file upload errors
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      statusCode = 400;
      errorCode = 'FILE_TOO_LARGE';
      message = 'Uploaded file exceeds the maximum allowed size limit (15MB).';
    } else {
      statusCode = 400;
      errorCode = 'FILE_UPLOAD_ERROR';
      message = err.message;
    }
  } else if (err.message === 'FILE_TYPE_NOT_SUPPORTED' || err.code === 'FILE_TYPE_NOT_SUPPORTED') {
    statusCode = 400;
    errorCode = 'FILE_TYPE_NOT_SUPPORTED';
    message = 'Unsupported file format. Please upload PDF, DOCX, or TXT documents.';
  }

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    statusCode = 400;
    errorCode = 'VALIDATION_ERROR';
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(', ');
  }

  // Handle duplicate key errors (e.g. unique email)
  if (err.code === 11000) {
    statusCode = 400;
    errorCode = 'DUPLICATE_KEY_ERROR';
    const field = Object.keys(err.keyValue)[0];
    message = `An account with that ${field} already exists.`;
  }

  // Handle CastError (invalid ObjectId)
  if (err.name === 'CastError') {
    statusCode = 404;
    errorCode = 'RESOURCE_NOT_FOUND';
    message = `Resource not found with ID of ${err.value}`;
  }

  if (statusCode >= 500) {
    console.error(`[Error] [${errorCode}] ${message}`);
    if (process.env.NODE_ENV === 'development' && err.stack) {
      console.error(err.stack);
    }
  } else {
    console.warn(`[Warn] [${errorCode}] ${message}`);
  }

  res.status(statusCode).json({
    success: false,
    errorCode,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
