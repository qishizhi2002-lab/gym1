const coachController = require('./coach.controller');

const coachRoutes = [
  { method: 'GET', path: '/api/coach/list', handler: coachController.listCoaches },
  { method: 'GET', path: '/api/coach/detail', handler: coachController.getCoachDetail },
  { method: 'GET', path: '/api/coach/reviews', handler: coachController.listReviews },
  { method: 'POST', path: '/api/coach/reviews', handler: coachController.createReview },

  { method: 'GET', path: '/api/admin/coach-schedules', handler: coachController.listSchedules, roles: ['coach'] },
  { method: 'POST', path: '/api/admin/coach-schedules', handler: coachController.createSchedule, roles: ['coach'] },
  { method: 'PUT', path: '/api/admin/coach-schedules', handler: coachController.updateSchedule, roles: ['coach'] },
  { method: 'DELETE', path: '/api/admin/coach-schedules', handler: coachController.deleteSchedule, roles: ['coach'] },

  { method: 'GET', path: '/api/admin/private-lessons', handler: coachController.listPrivateLessonBookings, roles: ['coach'] },
  { method: 'POST', path: '/api/admin/private-lessons/book', handler: coachController.adminBookPrivateLesson, roles: ['coach'] },
  { method: 'POST', path: '/api/private-lessons/book', handler: coachController.bookPrivateLesson },
  { method: 'POST', path: '/api/private-lessons/cancel', handler: coachController.cancelPrivateLesson },
  { method: 'POST', path: '/api/admin/private-lessons/complete', handler: coachController.completePrivateLesson, roles: ['coach'] },
];

module.exports = {
  coachRoutes,
};
