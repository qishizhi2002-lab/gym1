const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');
const { badRequest } = require('../../common/errors');
const { uploadRoot } = require('../../common/static-files');

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/gif', '.gif'],
]);

function readRequestBuffer(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;

    req.on('data', (chunk) => {
      size += chunk.length;

      if (size > MAX_IMAGE_SIZE + 1024 * 100) {
        reject(badRequest('Image file is too large'));
        req.destroy();
        return;
      }

      chunks.push(chunk);
    });

    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function getBoundary(contentType) {
  const match = contentType.match(/boundary=([^;]+)/i);
  return match ? match[1].replace(/^"|"$/g, '') : '';
}

function parseHeaderValue(headerLine, key) {
  const match = headerLine.match(new RegExp(`${key}="([^"]+)"`, 'i'));
  return match ? match[1] : '';
}

function parseMultipartFile(buffer, boundary) {
  const source = buffer.toString('latin1');
  const marker = `--${boundary}`;
  let cursor = 0;

  while (cursor < source.length) {
    const partStart = source.indexOf(marker, cursor);
    if (partStart === -1) break;

    const headerStart = partStart + marker.length + 2;
    const headerEnd = source.indexOf('\r\n\r\n', headerStart);
    if (headerEnd === -1) break;

    const nextPart = source.indexOf(marker, headerEnd + 4);
    if (nextPart === -1) break;

    const headers = source.slice(headerStart, headerEnd);
    const disposition = headers
      .split('\r\n')
      .find((line) => line.toLowerCase().startsWith('content-disposition'));

    const fieldName = disposition ? parseHeaderValue(disposition, 'name') : '';

    if (fieldName === 'file') {
      const contentTypeLine = headers
        .split('\r\n')
        .find((line) => line.toLowerCase().startsWith('content-type'));
      const mimeType = contentTypeLine ? contentTypeLine.split(':').slice(1).join(':').trim().toLowerCase() : '';
      const filename = disposition ? parseHeaderValue(disposition, 'filename') : '';
      const bodyStart = Buffer.byteLength(source.slice(0, headerEnd + 4), 'latin1');
      let bodyEnd = Buffer.byteLength(source.slice(0, nextPart), 'latin1');

      if (source.slice(nextPart - 2, nextPart) === '\r\n') {
        bodyEnd -= 2;
      }

      return {
        filename,
        mimeType,
        buffer: buffer.subarray(bodyStart, bodyEnd),
      };
    }

    cursor = nextPart;
  }

  return null;
}

function buildPublicUrl(req, relativeUrl) {
  const host = req.headers.host || `localhost:${process.env.PORT || 3000}`;
  return `http://${host}${relativeUrl}`;
}

async function uploadImage(request) {
  const contentType = request.headers['content-type'] || '';
  const boundary = getBoundary(contentType);

  if (!boundary) {
    throw badRequest('Invalid multipart upload request');
  }

  const rawBuffer = await readRequestBuffer(request.raw);
  const file = parseMultipartFile(rawBuffer, boundary);

  if (!file || !file.buffer.length) {
    throw badRequest('Please upload an image file with field name file');
  }

  if (!ALLOWED_IMAGE_TYPES.has(file.mimeType)) {
    throw badRequest('Only jpg, png, webp and gif images are supported');
  }

  if (file.buffer.length > MAX_IMAGE_SIZE) {
    throw badRequest('Image file is too large');
  }

  const dateFolder = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const ext = ALLOWED_IMAGE_TYPES.get(file.mimeType);
  const savedName = `${crypto.randomUUID()}${ext}`;
  const targetDir = path.join(uploadRoot, 'images', dateFolder);
  const targetPath = path.join(targetDir, savedName);

  await fs.mkdir(targetDir, { recursive: true });
  await fs.writeFile(targetPath, file.buffer);

  const relativeUrl = `/uploads/images/${dateFolder}/${savedName}`;

  return {
    url: buildPublicUrl(request.raw, relativeUrl),
    relativeUrl,
    filename: file.filename || savedName,
    size: file.buffer.length,
    mimeType: file.mimeType,
  };
}

module.exports = {
  uploadImage,
};
