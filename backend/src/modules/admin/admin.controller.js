const adminService = require('./admin.service');

async function login(request) {
  return adminService.login(request.body);
}

async function profile(request) {
  return adminService.profile(request.admin);
}

async function listUsers(request) {
  return adminService.listUsers(request.query);
}

async function updateUser(request) {
  return adminService.updateUser(request.query, request.body);
}

async function listTags() {
  return adminService.listTags();
}

async function createTag(request) {
  return adminService.createTag(request.body);
}

async function updateTag(request) {
  return adminService.updateTag(request.query, request.body);
}

async function deleteTag(request) {
  return adminService.deleteTag(request.query);
}

async function setUserTags(request) {
  return adminService.setUserTags(request.body);
}

async function getUserConsumption(request) {
  return adminService.getUserConsumption(request.query);
}

async function listOrders(request) {
  return adminService.listOrders(request.query);
}

async function listCoaches(request) {
  return adminService.listCoaches(request.query);
}

async function createCoach(request) {
  return adminService.createCoach(request.body);
}

async function updateCoach(request) {
  return adminService.updateCoach(request.query, request.body);
}

async function deleteCoach(request) {
  return adminService.deleteCoach(request.query);
}

async function listCourseBookings(request) {
  return adminService.listCourseBookings(request.query);
}

module.exports = {
  login,
  profile,
  listUsers,
  updateUser,
  listTags,
  createTag,
  updateTag,
  deleteTag,
  setUserTags,
  getUserConsumption,
  listOrders,
  listCoaches,
  createCoach,
  updateCoach,
  deleteCoach,
  listCourseBookings,
};
