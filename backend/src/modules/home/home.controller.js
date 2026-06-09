const homeService = require('./home.service');

async function getHome() {
  return homeService.getHomeData();
}

module.exports = {
  getHome,
};
