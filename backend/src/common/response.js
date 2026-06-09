const { AppError } = require('./errors');

function writeJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
  });
  res.end(JSON.stringify(payload));
}

function sendSuccess(res, data, message = 'ok') {
  writeJson(res, 200, {
    code: 0,
    message,
    data,
    timestamp: new Date().toISOString(),
  });
}

function sendError(res, error, context = {}) {
  const isAppError = error instanceof AppError;
  const statusCode = isAppError ? error.statusCode : 500;

  writeJson(res, statusCode, {
    code: isAppError ? error.code : 50000,
    message: isAppError ? error.message : 'Internal server error',
    error: isAppError ? error.details || null : null,
    timestamp: new Date().toISOString(),
    path: context.path || null,
  });
}

module.exports = {
  sendSuccess,
  sendError,
};
