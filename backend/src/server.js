const http = require('http');
const { env } = require('./config/env');
const { logger } = require('./common/logger');
const { router } = require('./router');
const { parseRequest } = require('./common/request');
const { sendError } = require('./common/response');
const { AppError } = require('./common/errors');
const { applyCors, handlePreflight } = require('./common/cors');
const { serveStaticUpload } = require('./common/static-files');

const server = http.createServer(async (req, res) => {
  applyCors(req, res);

  if (handlePreflight(req, res)) {
    return;
  }

  if (serveStaticUpload(req, res)) {
    return;
  }

  try {
    const request = await parseRequest(req);
    await router.handle(request, res);
  } catch (error) {
    const statusCode = error instanceof AppError ? error.statusCode : 500;

    if (statusCode >= 500) {
      logger.error(
        {
          err: error,
          method: req.method,
          path: req.url,
        },
        'Unhandled request error'
      );
    }

    sendError(res, error, {
      path: req.url,
    });
  }
});

server.on('clientError', (error, socket) => {
  logger.warn({ error }, 'Client connection error');
  socket.end('HTTP/1.1 400 Bad Request\r\n\r\n');
});

server.listen(env.PORT, () => {
  logger.info(
    {
      port: env.PORT,
      env: env.NODE_ENV,
    },
    'Gym mini program backend started'
  );
});

const shutdown = (signal) => {
  logger.info({ signal }, 'Shutdown signal received');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
