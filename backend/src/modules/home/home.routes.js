const homeController = require('./home.controller');

const homeRoutes = [
  {
    method: 'GET',
    path: '/api/home',
    handler: homeController.getHome,
  },
];

module.exports = {
  homeRoutes,
};
