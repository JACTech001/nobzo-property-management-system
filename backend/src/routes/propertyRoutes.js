const router = require('express').Router();
const {
  listProperties, getProperty, createProperty, updateProperty, deleteProperty
} = require('../controllers/propertyController');
const { authenticate, authorize } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');

router.get('/', asyncHandler(listProperties));
router.get('/:id', asyncHandler(getProperty));
router.post('/', authenticate, authorize('ADMIN'), asyncHandler(createProperty));
router.put('/:id', authenticate, authorize('ADMIN'), asyncHandler(updateProperty));
router.delete('/:id', authenticate, authorize('ADMIN'), asyncHandler(deleteProperty));

module.exports = router;
