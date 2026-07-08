const { body, validationResult } = require('express-validator');

/**
 * Runs after the validation chains. If any rule failed,
 * respond with 400 and a list of readable error messages.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => e.msg),
    });
  }
  next();
};

// ---------- Menu ----------
const menuValidationRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('category')
    .isIn(['appetizer', 'main-course', 'dessert', 'beverage', 'side'])
    .withMessage('Invalid category'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('available').optional().isBoolean().withMessage('available must be true/false'),
  body('ingredients').optional().isArray().withMessage('ingredients must be an array'),
];

// ---------- Table ----------
const tableValidationRules = [
  body('tableNumber').isInt({ min: 1 }).withMessage('tableNumber must be a positive integer'),
  body('capacity').isInt({ min: 1 }).withMessage('capacity must be a positive integer'),
];

// ---------- Reservation ----------
const reservationValidationRules = [
  body('customerName').trim().notEmpty().withMessage('customerName is required'),
  body('phone')
    .matches(/^[0-9+\-\s()]{7,20}$/)
    .withMessage('phone must be a valid phone number'),
  body('tableId').isMongoId().withMessage('tableId must be a valid Mongo ID'),
  body('reservationDate').isISO8601().withMessage('reservationDate must be a valid date (YYYY-MM-DD)'),
  body('reservationTime')
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage('reservationTime must be HH:MM (24-hour)'),
  body('guests').isInt({ min: 1 }).withMessage('guests must be at least 1'),
];

// ---------- Order ----------
const orderValidationRules = [
  body('tableId').isMongoId().withMessage('tableId must be a valid Mongo ID'),
  body('items').isArray({ min: 1 }).withMessage('items must be a non-empty array'),
  body('items.*.menuItem').isMongoId().withMessage('Each item needs a valid menuItem ID'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Each item quantity must be at least 1'),
];

// ---------- Inventory ----------
const inventoryUpdateRules = [
  body('quantity').optional().isFloat({ min: 0 }).withMessage('quantity must be >= 0'),
  body('minimumStockLevel')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('minimumStockLevel must be >= 0'),
  body('unit')
    .optional()
    .isIn(['kg', 'g', 'l', 'ml', 'pieces', 'packs'])
    .withMessage('Invalid unit'),
];

// ---------- Auth ----------
const loginValidationRules = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

const registerValidationRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
];

module.exports = {
  validate,
  menuValidationRules,
  tableValidationRules,
  reservationValidationRules,
  orderValidationRules,
  inventoryUpdateRules,
  loginValidationRules,
  registerValidationRules,
};
