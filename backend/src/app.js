const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || '*' }));
app.use(express.json({ limit: '1mb' }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 }));

const openApiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'NOBZO Property Management API',
    version: '1.0.0',
    description: 'API for user authentication and property management.'
  },
  servers: [{ url: '/api' }],
  paths: {}
};

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'API is running' });
});

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));
app.use(notFound);
app.use(errorHandler);

module.exports = app;
