const contentService = require('./content.service');

async function listBanners(request) {
  return contentService.listBanners(request.query);
}

async function createBanner(request) {
  return contentService.createBanner(request.body);
}

async function updateBanner(request) {
  return contentService.updateBanner(request.query, request.body);
}

async function deleteBanner(request) {
  return contentService.deleteBanner(request.query);
}

async function listArticles(request) {
  return contentService.listArticles(request.query);
}

async function createArticle(request) {
  return contentService.createArticle(request.body);
}

async function updateArticle(request) {
  return contentService.updateArticle(request.query, request.body);
}

async function deleteArticle(request) {
  return contentService.deleteArticle(request.query);
}

async function listCategories(request) {
  return contentService.listCategories(request.query);
}

async function createCategory(request) {
  return contentService.createCategory(request.body);
}

async function updateCategory(request) {
  return contentService.updateCategory(request.query, request.body);
}

async function deleteCategory(request) {
  return contentService.deleteCategory(request.query);
}

module.exports = {
  listBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  listArticles,
  createArticle,
  updateArticle,
  deleteArticle,
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
