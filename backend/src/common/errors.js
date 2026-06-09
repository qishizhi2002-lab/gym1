class AppError extends Error {
  constructor(message, options = {}) {
    super(message);
    this.name = 'AppError';
    this.code = options.code || 1;
    this.statusCode = options.statusCode || 400;
    this.details = options.details;
  }
}

function badRequest(message = 'Bad request', details) {
  return new AppError(message, {
    code: 40000,
    statusCode: 400,
    details,
  });
}

function unauthorized(message = 'Unauthorized') {
  return new AppError(message, {
    code: 40100,
    statusCode: 401,
  });
}

function forbidden(message = 'Forbidden') {
  return new AppError(message, {
    code: 40300,
    statusCode: 403,
  });
}

function notFound(message = 'Not found') {
  return new AppError(message, {
    code: 40400,
    statusCode: 404,
  });
}

function conflict(message = 'Conflict', details) {
  return new AppError(message, {
    code: 40900,
    statusCode: 409,
    details,
  });
}

module.exports = {
  AppError,
  badRequest,
  unauthorized,
  forbidden,
  notFound,
  conflict,
};
