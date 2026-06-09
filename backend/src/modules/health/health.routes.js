const { getHealth } = require('./health.controller');

const healthRoutes = [
  {
    method: 'GET',
    path: '/api/health',
    handler: getHealth,
  },
];

module.exports = {
  healthRoutes,
};
