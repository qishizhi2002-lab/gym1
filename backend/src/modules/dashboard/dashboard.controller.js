const dashboardService = require('./dashboard.service');

async function overview(request) {
  return dashboardService.overview(request.query);
}

async function hotCourses(request) {
  return dashboardService.hotCourses(request.query);
}

async function revenue(request) {
  return dashboardService.revenue(request.query);
}

module.exports = {
  overview,
  hotCourses,
  revenue,
};
