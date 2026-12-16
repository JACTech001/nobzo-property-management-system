const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');
const authRoutes = require('./routes/authRoutes');
const propertyRoutes = require('./routes/propertyRoutes');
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
    description: 'REST API for user authentication and property management.'
  },
  servers: [{ url: '/api' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
    },
    schemas: {
      PropertyInput: {
        type: 'object',
        required: ['title', 'description', 'price', 'location'],
        properties: {
          title: { type: 'string', minLength: 3, maxLength: 150 },
          description: { type: 'string', minLength: 10, maxLength: 5000 },
          price: { type: 'number', exclusiveMinimum: 0 },
          location: { type: 'string', minLength: 2, maxLength: 200 },
          images: { type: 'array', items: { type: 'string', format: 'uri' }, maxItems: 10 }
        }
      }
    }
  },
  paths: {
    '/health': {
      get: { summary: 'Check API health', responses: { 200: { description: 'API is running' } } }
    },
    '/auth/register': {
      post: {
        summary: 'Register a user account',
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['name', 'email', 'password'], properties: { name: { type: 'string' }, email: { type: 'string', format: 'email' }, password: { type: 'string', minLength: 8 } } } } } },
        responses: { 201: { description: 'Account created' }, 400: { description: 'Validation error' }, 409: { description: 'Email already exists' } }
      }
    },
    '/auth/login': {
      post: {
        summary: 'Log in and receive a JWT',
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['email', 'password'], properties: { email: { type: 'string', format: 'email' }, password: { type: 'string' } } } } } },
        responses: { 200: { description: 'Login successful' }, 401: { description: 'Invalid credentials' } }
      }
    },
    '/auth/me': {
      get: { summary: 'Get the authenticated user', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Current user' }, 401: { description: 'Unauthenticated' } } }
    },
    '/properties': {
      get: {
        summary: 'List properties',
        parameters: [{ in: 'query', name: 'page', schema: { type: 'integer', minimum: 1 } }, { in: 'query', name: 'limit', schema: { type: 'integer', minimum: 1, maximum: 50 } }],
        responses: { 200: { description: 'Paginated property list' } }
      },
      post: {
        summary: 'Create a property (admin only)',
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/PropertyInput' } } } },
        responses: { 201: { description: 'Property created' }, 401: { description: 'Unauthenticated' }, 403: { description: 'Admin role required' }, 400: { description: 'Validation error' } }
      }
    },
    '/properties/{id}': {
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
      get: { summary: 'Get property details', responses: { 200: { description: 'Property details' }, 404: { description: 'Property not found' } } },
      put: {
        summary: 'Update a property (admin only)',
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/PropertyInput' } } } },
        responses: { 200: { description: 'Property updated' }, 401: { description: 'Unauthenticated' }, 403: { description: 'Admin role required' }, 404: { description: 'Property not found' } }
      },
      delete: { summary: 'Delete a property (admin only)', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Property deleted' }, 401: { description: 'Unauthenticated' }, 403: { description: 'Admin role required' }, 404: { description: 'Property not found' } } }
    }
  }
};

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'API is running' });
});
app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));
app.use(notFound);
app.use(errorHandler);

module.exports = app;
