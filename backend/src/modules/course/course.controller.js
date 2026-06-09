const { verifyUserToken } = require('../../common/auth');
const courseService = require('./course.service');

async function listTemplates(request) {
  return courseService.listTemplates(request.query);
}

async function createTemplate(request) {
  return courseService.createTemplate(request.body);
}

async function updateTemplate(request) {
  return courseService.updateTemplate(request.query, request.body);
}

async function deleteTemplate(request) {
  return courseService.deleteTemplate(request.query);
}

async function listSessions(request) {
  return courseService.listSessions(request.query, {
    publicOnly: request.pathname === '/api/course/list',
  });
}

async function getSessionDetail(request) {
  return courseService.getSessionDetail(request.query);
}

async function listMyBookings(request) {
  const authUser = verifyUserToken(request);
  return courseService.listMyBookings(authUser, request.query);
}

async function createSession(request) {
  return courseService.createSession(request.body);
}

async function updateSession(request) {
  return courseService.updateSession(request.query, request.body);
}

async function deleteSession(request) {
  return courseService.deleteSession(request.query);
}

async function bookCourse(request) {
  const authUser = verifyUserToken(request);
  return courseService.bookCourse(authUser, request.body);
}

async function cancelBooking(request) {
  const authUser = verifyUserToken(request);
  return courseService.cancelBooking(authUser, request.body);
}

async function checkInBooking(request) {
  return courseService.checkInBooking(request.body);
}

async function getSessionStats(request) {
  return courseService.getSessionStats(request.query);
}

module.exports = {
  listTemplates,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  listSessions,
  getSessionDetail,
  listMyBookings,
  createSession,
  updateSession,
  deleteSession,
  bookCourse,
  cancelBooking,
  checkInBooking,
  getSessionStats,
};
