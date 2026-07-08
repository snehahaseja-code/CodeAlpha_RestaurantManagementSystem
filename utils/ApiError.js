/**
 * Custom error class so controllers can throw errors
 * with an HTTP status code attached. The centralized
 * error middleware reads statusCode to build the response.
 */
class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ApiError;
