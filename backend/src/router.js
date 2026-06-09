const { notFound } = require('./common/errors');
const { sendSuccess } = require('./common/response');
const { healthRoutes } = require('./modules/health/health.routes');
const { userRoutes } = require('./modules/user/user.routes');
const { homeRoutes } = require('./modules/home/home.routes');
const { contentRoutes } = require('./modules/content/content.routes');
const { courseRoutes } = require('./modules/course/course.routes');
const { coachRoutes } = require('./modules/coach/coach.routes');
const { memberRoutes } = require('./modules/member/member.routes');
const { adminRoutes } = require('./modules/admin/admin.routes');
const { dashboardRoutes } = require('./modules/dashboard/dashboard.routes');
const { uploadRoutes } = require('./modules/upload/upload.routes');
const { verifyAdminRequest } = require('./common/admin-auth');

class Router {
  constructor() {
    this.routes = [];
  }

  register(method, pathname, handler, options = {}) {
    this.routes.push({
      method: method.toUpperCase(),
      path: pathname,
      pathname,
      handler,
      roles: options.roles,
      public: options.public,
    });
  }

  async handle(request, res) {
    const matchedRoute = this.routes.find((route) => {
      return route.method === request.method && route.pathname === request.pathname;
    });

    if (!matchedRoute) {
      throw notFound(`Route ${request.method} ${request.pathname} not found`);
    }

    if (matchedRoute.path?.startsWith('/api/admin/') && !matchedRoute.public) {
      await verifyAdminRequest(request, matchedRoute.roles || ['super_admin']);
    }

    const result = await matchedRoute.handler(request);
    sendSuccess(res, result);
  }
}

const router = new Router();

for (const route of healthRoutes) {
  router.register(route.method, route.path, route.handler, route);
}

for (const route of userRoutes) {
  router.register(route.method, route.path, route.handler, route);
}

for (const route of homeRoutes) {
  router.register(route.method, route.path, route.handler, route);
}

for (const route of contentRoutes) {
  router.register(route.method, route.path, route.handler, route);
}

for (const route of courseRoutes) {
  router.register(route.method, route.path, route.handler, route);
}

for (const route of coachRoutes) {
  router.register(route.method, route.path, route.handler, route);
}

for (const route of memberRoutes) {
  router.register(route.method, route.path, route.handler, route);
}

for (const route of adminRoutes) {
  router.register(route.method, route.path, route.handler, route);
}

for (const route of dashboardRoutes) {
  router.register(route.method, route.path, route.handler, route);
}

for (const route of uploadRoutes) {
  router.register(route.method, route.path, route.handler, route);
}

module.exports = {
  router,
};
