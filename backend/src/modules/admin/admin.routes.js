const adminController = require('./admin.controller');

const adminRoutes = [
  { method: 'POST', path: '/api/admin/login', handler: adminController.login, public: true },
  { method: 'GET', path: '/api/admin/profile', handler: adminController.profile, roles: ['super_admin', 'content', 'member', 'course', 'coach', 'dashboard'] },

  { method: 'GET', path: '/api/admin/users', handler: adminController.listUsers, roles: ['member'] },
  { method: 'PUT', path: '/api/admin/users', handler: adminController.updateUser, roles: ['member'] },
  { method: 'GET', path: '/api/admin/users/consumption', handler: adminController.getUserConsumption, roles: ['member'] },
  { method: 'POST', path: '/api/admin/users/tags', handler: adminController.setUserTags, roles: ['member'] },
  { method: 'GET', path: '/api/admin/orders', handler: adminController.listOrders, roles: ['member'] },

  { method: 'GET', path: '/api/admin/user-tags', handler: adminController.listTags, roles: ['member'] },
  { method: 'POST', path: '/api/admin/user-tags', handler: adminController.createTag, roles: ['member'] },
  { method: 'PUT', path: '/api/admin/user-tags', handler: adminController.updateTag, roles: ['member'] },
  { method: 'DELETE', path: '/api/admin/user-tags', handler: adminController.deleteTag, roles: ['member'] },

  { method: 'GET', path: '/api/admin/coaches', handler: adminController.listCoaches, roles: ['coach'] },
  { method: 'POST', path: '/api/admin/coaches', handler: adminController.createCoach, roles: ['coach'] },
  { method: 'PUT', path: '/api/admin/coaches', handler: adminController.updateCoach, roles: ['coach'] },
  { method: 'DELETE', path: '/api/admin/coaches', handler: adminController.deleteCoach, roles: ['coach'] },

  { method: 'GET', path: '/api/admin/course-bookings', handler: adminController.listCourseBookings, roles: ['course'] },
];

module.exports = {
  adminRoutes,
};
