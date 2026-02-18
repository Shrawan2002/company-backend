const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const tubeTypeController = require('../controllers/LisTubeTypeController');

// Validation rules
const createTubeTypeValidation = [
  body('tube_code')
    .notEmpty()
    .withMessage('Tube code is required')
    .isLength({ min: 1, max: 20 })
    .withMessage('Tube code must be between 1 and 20 characters')
    .trim(),
  body('description')
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 1, max: 100 })
    .withMessage('Description must be between 1 and 100 characters')
    .trim(),
  body('color')
    .notEmpty()
    .withMessage('Color is required')
    .isLength({ min: 1, max: 30 })
    .withMessage('Color must be between 1 and 30 characters')
    .trim(),
  body('additive')
    .notEmpty()
    .withMessage('Additive is required')
    .isLength({ min: 1, max: 50 })
    .withMessage('Additive must be between 1 and 50 characters')
    .trim(),
  body('typical_volume_ml')
    .isFloat({ min: 0.1 })
    .withMessage('Typical volume must be at least 0.1 ml'),
  body('draw_order')
    .isInt({ min: 1 })
    .withMessage('Draw order must be a positive integer'),
  body('status')
    .optional()
    .isIn(['active', 'inactive', 'default'])
    .withMessage('Status must be active, inactive, or default')
];

const updateTubeTypeValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid tube type ID'),
  body('tube_code')
    .optional()
    .isLength({ min: 1, max: 20 })
    .withMessage('Tube code must be between 1 and 20 characters')
    .trim(),
  body('description')
    .optional()
    .isLength({ min: 1, max: 100 })
    .withMessage('Description must be between 1 and 100 characters')
    .trim(),
  body('color')
    .optional()
    .isLength({ min: 1, max: 30 })
    .withMessage('Color must be between 1 and 30 characters')
    .trim(),
  body('additive')
    .optional()
    .isLength({ min: 1, max: 50 })
    .withMessage('Additive must be between 1 and 50 characters')
    .trim(),
  body('typical_volume_ml')
    .optional()
    .isFloat({ min: 0.1 })
    .withMessage('Typical volume must be at least 0.1 ml'),
  body('draw_order')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Draw order must be a positive integer'),
  body('status')
    .optional()
    .isIn(['active', 'inactive', 'default'])
    .withMessage('Status must be active, inactive, or default')
];

// Routes mapped according to your pattern
router.get('/tube-type/dropdown', tubeTypeController.getTubeTypesDropdown);
router.post('/tube-type/create', createTubeTypeValidation, tubeTypeController.createTubeType);
router.get('/tube-type/list', tubeTypeController.getTubeTypes);
router.get('/tube-type/:id', 
  param('id').isMongoId().withMessage('Invalid tube type ID'),
  tubeTypeController.getTubeTypeById
);
router.put('/tube-type/update/:id', updateTubeTypeValidation, tubeTypeController.updateTubeType);
router.put('/tube-type/cancel/:id', 
  param('id').isMongoId().withMessage('Invalid tube type ID'),
  tubeTypeController.cancelTubeType
);
router.delete('/tube-type/delete/:id', 
  param('id').isMongoId().withMessage('Invalid tube type ID'),
  tubeTypeController.deleteTubeType
);


module.exports = router; 