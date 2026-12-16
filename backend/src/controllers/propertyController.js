const prisma = require('../config/database');
const { propertySchema } = require('../validators/schemas');

function validateProperty(body) {
  return propertySchema.safeParse(body);
}

async function listProperties(req, res) {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
  const [properties, total] = await Promise.all([
    prisma.property.findMany({
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma.property.count()
  ]);

  return res.json({
    success: true,
    data: {
      properties,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
    }
  });
}

async function getProperty(req, res) {
  const property = await prisma.property.findUnique({ where: { id: req.params.id } });
  if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
  return res.json({ success: true, data: { property } });
}

async function createProperty(req, res) {
  const parsed = validateProperty(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors: parsed.error.flatten().fieldErrors });
  }
  const property = await prisma.property.create({ data: parsed.data });
  return res.status(201).json({ success: true, message: 'Property created successfully', data: { property } });
}

async function updateProperty(req, res) {
  const parsed = validateProperty(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors: parsed.error.flatten().fieldErrors });
  }
  const exists = await prisma.property.findUnique({ where: { id: req.params.id } });
  if (!exists) return res.status(404).json({ success: false, message: 'Property not found' });
  const property = await prisma.property.update({ where: { id: req.params.id }, data: parsed.data });
  return res.json({ success: true, message: 'Property updated successfully', data: { property } });
}

async function deleteProperty(req, res) {
  const exists = await prisma.property.findUnique({ where: { id: req.params.id } });
  if (!exists) return res.status(404).json({ success: false, message: 'Property not found' });
  await prisma.property.delete({ where: { id: req.params.id } });
  return res.json({ success: true, message: 'Property deleted successfully' });
}

module.exports = { listProperties, getProperty, createProperty, updateProperty, deleteProperty };
