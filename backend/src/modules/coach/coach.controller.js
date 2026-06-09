const { verifyUserToken } = require('../../common/auth');
const coachService = require('./coach.service');

async function listCoaches(request) {
  return coachService.listCoaches(request.query);
}

async function getCoachDetail(request) {
  return coachService.getCoachDetail(request.query);
}

async function listSchedules(request) {
  return coachService.listSchedules(request.query);
}

async function listPrivateLessonBookings(request) {
  return coachService.listPrivateLessonBookings(request.query);
}

async function createSchedule(request) {
  return coachService.createSchedule(request.body);
}

async function updateSchedule(request) {
  return coachService.updateSchedule(request.query, request.body);
}

async function deleteSchedule(request) {
  return coachService.deleteSchedule(request.query);
}

async function bookPrivateLesson(request) {
  return coachService.bookPrivateLesson(verifyUserToken(request), request.body);
}

async function cancelPrivateLesson(request) {
  return coachService.cancelPrivateLesson(verifyUserToken(request), request.body);
}

async function completePrivateLesson(request) {
  return coachService.completePrivateLesson(request.body);
}

async function adminBookPrivateLesson(request) {
  return coachService.adminBookPrivateLesson(request.body);
}

async function createReview(request) {
  return coachService.createReview(verifyUserToken(request), request.body);
}

async function listReviews(request) {
  return coachService.listReviews(request.query);
}

module.exports = {
  listCoaches,
  getCoachDetail,
  listSchedules,
  listPrivateLessonBookings,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  bookPrivateLesson,
  cancelPrivateLesson,
  completePrivateLesson,
  adminBookPrivateLesson,
  createReview,
  listReviews,
};
