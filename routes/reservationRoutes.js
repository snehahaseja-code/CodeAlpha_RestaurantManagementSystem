const express = require('express');
const router = express.Router();

const {
  createReservation,
  getReservations,
  deleteReservation,
} = require('../controllers/reservationController');
const { protect } = require('../middleware/authMiddleware');
const { reservationValidationRules, validate } = require('../middleware/validators');

// Public: customers can create reservations
router.post('/', reservationValidationRules, validate, createReservation);

// Admin-only: view all reservations and cancel them
router.get('/', protect, getReservations);
router.delete('/:id', protect, deleteReservation);

module.exports = router;
