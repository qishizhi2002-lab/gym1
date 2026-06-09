const uploadService = require('./upload.service');

async function uploadImage(request) {
  return uploadService.uploadImage(request);
}

module.exports = {
  uploadImage,
};
