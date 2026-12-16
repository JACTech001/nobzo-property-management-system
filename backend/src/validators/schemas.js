const { z } = require('zod');

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(128)
});

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128)
});

const propertySchema = z.object({
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().min(10).max(5000),
  price: z.coerce.number().positive().finite(),
  location: z.string().trim().min(2).max(200),
  images: z.array(z.string().url()).max(10).default([])
});

module.exports = { registerSchema, loginSchema, propertySchema };
