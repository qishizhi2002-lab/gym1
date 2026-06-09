const contentController = require('./content.controller');

const contentRoutes = [
  { method: 'GET', path: '/api/admin/banners', handler: contentController.listBanners, roles: ['content'] },
  { method: 'POST', path: '/api/admin/banners', handler: contentController.createBanner, roles: ['content'] },
  { method: 'PUT', path: '/api/admin/banners', handler: contentController.updateBanner, roles: ['content'] },
  { method: 'DELETE', path: '/api/admin/banners', handler: contentController.deleteBanner, roles: ['content'] },

  { method: 'GET', path: '/api/admin/articles', handler: contentController.listArticles, roles: ['content'] },
  { method: 'POST', path: '/api/admin/articles', handler: contentController.createArticle, roles: ['content'] },
  { method: 'PUT', path: '/api/admin/articles', handler: contentController.updateArticle, roles: ['content'] },
  { method: 'DELETE', path: '/api/admin/articles', handler: contentController.deleteArticle, roles: ['content'] },

  { method: 'GET', path: '/api/admin/categories', handler: contentController.listCategories, roles: ['content'] },
  { method: 'POST', path: '/api/admin/categories', handler: contentController.createCategory, roles: ['content'] },
  { method: 'PUT', path: '/api/admin/categories', handler: contentController.updateCategory, roles: ['content'] },
  { method: 'DELETE', path: '/api/admin/categories', handler: contentController.deleteCategory, roles: ['content'] },
];

module.exports = {
  contentRoutes,
};
