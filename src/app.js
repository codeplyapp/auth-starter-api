const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const swaggerUi = require('swagger-ui-express');

const env = require('./config/env');
const swaggerSpec = require('./swagger');
const { generalLimiter } = require('./middlewares/rateLimit');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');
const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/user/user.routes');

const app = express();

app.set('trust proxy', env.TRUST_PROXY ? 1 : false);

app.use(helmet());
app.use(
  cors(
    env.CORS_ORIGIN === '*'
      ? {}
      : { origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()) }
  )
);
app.use(express.json());

app.use(generalLimiter);

app.get('/', (req, res) => {
  res.json({
    success: true,
    name: 'Auth Starter API',
    version: '1.0.0',
    docs: '/api-docs',
    health: '/health',
  });
});

app.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

function setSwaggerDoc(req, res, next) {
  const protocol = req.get('x-forwarded-proto') || req.protocol;
  const host = req.get('host');
  req.swaggerDoc = {
    ...swaggerSpec,
    servers: [{ url: `${protocol}://${host}`, description: 'Server ini' }],
  };
  next();
}

app.use(
  '/api-docs',
  setSwaggerDoc,
  swaggerUi.serveFiles(),
  swaggerUi.setup(swaggerSpec, {
    customSiteTitle: 'Auth Starter API - Dokumentasi',
  })
);

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
