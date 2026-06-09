const { URL } = require('url');
const { badRequest } = require('./errors');

const JSON_BODY_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const MAX_BODY_SIZE = 1024 * 1024;

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';

    req.on('data', (chunk) => {
      body += chunk;

      if (Buffer.byteLength(body) > MAX_BODY_SIZE) {
        reject(badRequest('Request body is too large'));
        req.destroy();
      }
    });

    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

async function parseJsonBody(req) {
  if (!JSON_BODY_METHODS.has(req.method)) {
    return null;
  }

  const contentType = req.headers['content-type'] || '';

  if (contentType.includes('multipart/form-data')) {
    return null;
  }

  const rawBody = await readBody(req);

  if (!rawBody) {
    return null;
  }

  if (!contentType.includes('application/json')) {
    throw badRequest('Content-Type must be application/json');
  }

  try {
    return JSON.parse(rawBody);
  } catch (error) {
    throw badRequest('Invalid JSON request body', {
      reason: error.message,
    });
  }
}

async function parseRequest(req) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const query = Object.fromEntries(url.searchParams.entries());
  const body = await parseJsonBody(req);

  return {
    raw: req,
    method: req.method.toUpperCase(),
    url: req.url,
    pathname: url.pathname,
    query,
    body,
    headers: req.headers,
  };
}

module.exports = {
  parseRequest,
};
