const dashboardController = require('./dashboard.controller');

const dashboardRoutes = [
  { method: 'GET', path: '/api/admin/dashboard/overview', handler: dashboardController.overview, roles: ['dashboard'] },
  { method: 'GET', path: '/api/admin/dashboard/hot-courses', handler: dashboardController.hotCourses, roles: ['dashboard'] },
  { method: 'GET', path: '/api/admin/dashboard/revenue', handler: dashboardController.revenue, roles: ['dashboard'] },
];

module.exports = {
  dashboardRoutes,
};
