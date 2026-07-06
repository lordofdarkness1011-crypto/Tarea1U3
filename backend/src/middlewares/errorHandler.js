import logger from '../utils/logger.js';

export class AppError extends Error {
  constructor(message, statusCode, errorCode = 'ERROR_GENERICO') {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.isOperational = true; // Error predecible
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.errorCode = err.errorCode || (err.statusCode === 500 ? 'INTERNAL_SERVER_ERROR' : 'BAD_REQUEST');

  logger.emit('event', {
    type: err.statusCode >= 500 ? 'INTERNAL_ERROR' : 'VALIDATION_ERROR',
    message: err.message,
    details: {
      statusCode: err.statusCode,
      stack: err.isOperational ? undefined : err.stack,
      url: req.originalUrl,
      method: req.method,
      ip: req.ip
    }
  });

  res.status(err.statusCode).json({
    timestamp: new Date().toISOString(),
    status: err.statusCode,
    error: err.errorCode,
    message: err.message,
    path: req.originalUrl
  });
};
