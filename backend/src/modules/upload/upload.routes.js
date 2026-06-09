const uploadController = require('./upload.controller');

const uploadRoutes = [
  { method: 'POST', path: '/api/admin/upload/image', handler: uploadController.uploadImage, roles: ['coach', 'course', 'content'] },
];

module.exports = {
  uploadRoutes,
};
