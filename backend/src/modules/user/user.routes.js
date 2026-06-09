const userController = require('./user.controller');

const userRoutes = [
  {
    method: 'POST',
    path: '/api/user/login',
    handler: userController.login,
  },
  {
    method: 'GET',
    path: '/api/user/info',
    handler: userController.getUserInfo,
  },
  {
    method: 'PUT',
    path: '/api/user/update',
    handler: userController.updateUserInfo,
  },
];

module.exports = {
  userRoutes,
};
