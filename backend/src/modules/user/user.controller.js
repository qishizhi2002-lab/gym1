const { verifyUserToken } = require('../../common/auth');
const userService = require('./user.service');

async function login(request) {
  return userService.login(request.body);
}

async function getUserInfo(request) {
  const authUser = verifyUserToken(request);
  return userService.getUserInfo(authUser);
}

async function updateUserInfo(request) {
  const authUser = verifyUserToken(request);
  return userService.updateUserInfo(authUser, request.body);
}

module.exports = {
  login,
  getUserInfo,
  updateUserInfo,
};
