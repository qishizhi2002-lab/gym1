const courseController = require('./course.controller');

const courseRoutes = [
  { method: 'GET', path: '/api/admin/course-templates', handler: courseController.listTemplates, roles: ['course'] },
  { method: 'POST', path: '/api/admin/course-templates', handler: courseController.createTemplate, roles: ['course'] },
  { method: 'PUT', path: '/api/admin/course-templates', handler: courseController.updateTemplate, roles: ['course'] },
  { method: 'DELETE', path: '/api/admin/course-templates', handler: courseController.deleteTemplate, roles: ['course'] },

  { method: 'GET', path: '/api/admin/course-sessions', handler: courseController.listSessions, roles: ['course'] },
  { method: 'POST', path: '/api/admin/course-sessions', handler: courseController.createSession, roles: ['course'] },
  { method: 'PUT', path: '/api/admin/course-sessions', handler: courseController.updateSession, roles: ['course'] },
  { method: 'DELETE', path: '/api/admin/course-sessions', handler: courseController.deleteSession, roles: ['course'] },
  { method: 'GET', path: '/api/admin/course-sessions/stats', handler: courseController.getSessionStats, roles: ['course'] },
  { method: 'POST', path: '/api/admin/course/checkin', handler: courseController.checkInBooking, roles: ['course'] },

  { method: 'GET', path: '/api/course/list', handler: courseController.listSessions },
  { method: 'GET', path: '/api/course/detail', handler: courseController.getSessionDetail },
  { method: 'GET', path: '/api/course/bookings', handler: courseController.listMyBookings },
  { method: 'POST', path: '/api/course/book', handler: courseController.bookCourse },
  { method: 'POST', path: '/api/course/cancel', handler: courseController.cancelBooking },
];

module.exports = {
  courseRoutes,
};
