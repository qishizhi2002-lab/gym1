const jwt = require('jsonwebtoken');
const { env } = require('../config/env');
const { unauthorized } = require('./errors');

function signUserToken(user) {
  return jwt.sign(
    {
      sub: String(user.id),
      openid: user.openid,
    },
    env.JWT_SECRET,
    {
      expiresIn: env.JWT_EXPIRES_IN,
    }
  );
}

function getBearerToken(request) {
  const authorization = request.headers.authorization || '';
  const [scheme, token] = authorization.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw unauthorized('Missing bearer token');
  }

  return token;
}

function verifyUserToken(request) {
  const token = getBearerToken(request);

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    return {
      id: Number(payload.sub),
      openid: payload.openid,
    };
  } catch (error) {
    throw unauthorized('Invalid or expired token');
  }
}

module.exports = {
  signUserToken,
  verifyUserToken,
};
