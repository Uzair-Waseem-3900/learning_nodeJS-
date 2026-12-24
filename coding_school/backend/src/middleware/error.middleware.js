const { env } = require('../config/env');

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = error.statusCode || error.status || 500;
  let message = error.message || 'An unexpected error occurred.';

  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = 'Please check the submitted information.';
  } else if (error.name === 'CastError' || error.name === 'SyntaxError') {
    statusCode = 400;
    message = 'The request contains invalid data.';
  } else if (error.code === 11000) {
    statusCode = 409;
    message = 'An account with that email already exists.';
  }

  if (statusCode >= 500) {
    console.error(error);
    message = 'Something went wrong. Please try again.';
  }

  const response = { message };
  if (env.NODE_ENV !== 'production' && statusCode >= 500) {
    response.stack = error.stack;
  }

  return res.status(statusCode).json(response);
}

module.exports = { errorHandler };
