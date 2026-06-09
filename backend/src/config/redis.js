const { createClient } = require('redis');
const { env } = require('./env');
const { logger } = require('../common/logger');

const redisClient = createClient({
  socket: {
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
  },
  password: env.REDIS_PASSWORD || undefined,
  database: env.REDIS_DATABASE,
});

redisClient.on('error', (error) => {
  logger.error({ error }, 'Redis client error');
});

async function connectRedis() {
  if (!redisClient.isOpen) {
    await redisClient.connect();
  }

  return redisClient;
}

module.exports = {
  redisClient,
  connectRedis,
};
