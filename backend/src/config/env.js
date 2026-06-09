const path = require('path');
const dotenv = require('dotenv');
const Joi = require('joi');

dotenv.config({
  path: path.resolve(__dirname, '../../.env'),
});

const schema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
  PORT: Joi.number().integer().min(1).max(65535).default(3000),

  DB_HOST: Joi.string().default('127.0.0.1'),
  DB_PORT: Joi.number().integer().min(1).max(65535).default(3306),
  DB_USERNAME: Joi.string().default('root'),
  DB_PASSWORD: Joi.string().allow('').default('root'),
  DB_DATABASE: Joi.string().default('gym_mini_program'),
  DB_CONNECTION_LIMIT: Joi.number().integer().min(1).max(100).default(10),

  REDIS_HOST: Joi.string().default('127.0.0.1'),
  REDIS_PORT: Joi.number().integer().min(1).max(65535).default(6379),
  REDIS_PASSWORD: Joi.string().allow('').default(''),
  REDIS_DATABASE: Joi.number().integer().min(0).default(0),

  JWT_SECRET: Joi.string().min(16).default('32a8s7d9f0gh3j4k5l6z7x8c9v0b1n2m'),
  JWT_EXPIRES_IN: Joi.string().default('7d'),

  CORS_ORIGINS: Joi.string().allow('').default('http://localhost:5173,http://127.0.0.1:5173'),

  WECHAT_APP_ID: Joi.string().allow('').default(''),
  WECHAT_APP_SECRET: Joi.string().allow('').default(''),
}).unknown(true);

const { value, error } = schema.validate(process.env, {
  abortEarly: false,
  convert: true,
});

if (error) {
  const details = error.details.map((detail) => detail.message).join('; ');
  throw new Error(`Invalid environment configuration: ${details}`);
}

module.exports = {
  env: value,
};
