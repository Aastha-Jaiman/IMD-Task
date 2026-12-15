const express = require('express');
const router = express.Router();
const {
  getPublicConfig,
  getAllConfig,
  createCategory,
  updateCategory,
  deleteCategory,
  createSeverity,
  updateSeverity,
  deleteSeverity,
  createField,
  updateField,
  deleteField,
} = require('../controllers/configController');
const { protect, requirePermission } = require('../middleware/authMiddleware');

// Public config used by live carousel & forms
router.get('/public', getPublicConfig);

// Full config for admins / permitted managers
router.get('/all', protect, getAllConfig);

// Categories CRUD
router.post('/categories', protect, requirePermission('canManageCategories'), createCategory);
router.put('/categories/:id', protect, requirePermission('canManageCategories'), updateCategory);
router.delete('/categories/:id', protect, requirePermission('canManageCategories'), deleteCategory);

// Severities CRUD
router.post('/severities', protect, requirePermission('canManageCategories'), createSeverity);
router.put('/severities/:id', protect, requirePermission('canManageCategories'), updateSeverity);
router.delete('/severities/:id', protect, requirePermission('canManageCategories'), deleteSeverity);

// Dynamic Fields CRUD
router.post('/fields', protect, requirePermission('canManageFields'), createField);
router.put('/fields/:id', protect, requirePermission('canManageFields'), updateField);
router.delete('/fields/:id', protect, requirePermission('canManageFields'), deleteField);

module.exports = router;
