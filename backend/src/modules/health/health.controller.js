const { env } = require('../../config/env');

async function getHealth() {
  return {
    status: 'ok',
    env: env.NODE_ENV,
    timestamp: new Date().toISOString(),
  };
}

module.exports = {
  getHealth,
};
