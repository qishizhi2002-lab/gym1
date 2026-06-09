const fs = require('fs');
const path = require('path');

const uploadRoot = path.resolve(__dirname, '../../uploads');

const mimeTypes = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

function isUploadRequest(req) {
  return (req.method === 'GET' || req.method === 'HEAD') && req.url?.startsWith('/uploads/');
}

function serveStaticUpload(req, res) {
  if (!isUploadRequest(req)) {
    return false;
  }

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const relativePath = decodeURIComponent(url.pathname.replace(/^\/uploads\//, ''));
  const filePath = path.resolve(uploadRoot, relativePath);

  if (!filePath.startsWith(uploadRoot + path.sep)) {
    res.writeHead(403);
    res.end();
    return true;
  }

  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    res.writeHead(404);
    res.end();
    return true;
  }

  const contentType = mimeTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream';

  res.writeHead(200, {
    'Content-Type': contentType,
  });

  if (req.method === 'HEAD') {
    res.end();
    return true;
  }

  fs.createReadStream(filePath).pipe(res);
  return true;
}

module.exports = {
  serveStaticUpload,
  uploadRoot,
};
