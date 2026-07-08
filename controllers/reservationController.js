const Reservation = require('../models/Reservation');
const Table = require('../models/Table');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Create a reservation
 * @route   POST /api/reservations
 * @access  Public
 *
 * Business logic:
 *  1. Table must exist.
 *  2. Guests must not exceed table capacity.
 *  3. The same table cannot have two CONFIRMED reservations
 *     for the same date + time slot (double-booking prevention).
 *  4. On success the table is marked unavailable.
 */
const createReservation = asyncHandler(async (req, res) => {
  const { customerName, phone, tableId, reservationDate, reservationTime, guests } = req.body;

  // 1. Verify the table exists
  const table = await Table.findById(tableId);
  if (!table) throw new ApiError(404, 'Table not found');

  // 2. Capacity check
  if (guests > table.capacity) {
    throw new ApiError(
      400,
      `Table ${table.tableNumber} only seats ${table.capacity} guests, but ${guests} were requested`
    );
  }

  // Normalize the date to midnight so "2026-07-10" and
  // "2026-07-10T00:00:00Z" compare as the same day
  const dateOnly = new Date(reservationDate);
  dateOnly.setUTCHours(0, 0, 0, 0);

  // 3. Double-booking prevention: same table + same day + same time slot
  const conflict = await Reservation.findOne({
    tableId,
    reservationDate: dateOnly,
    reservationTime,
    status: 'confirmed',
  });

  if (conflict) {
    throw new ApiError(
      409,
      `Table ${table.tableNumber} is already reserved on ${dateOnly.toISOString().split('T')[0]} at ${reservationTime}`
    );
  }

  // Create the reservation
  const reservation = await Reservation.create({
    customerName,
    phone,
    tableId,
    reservationDate: dateOnly,
    reservationTime,
    guests,
  });

  // 4. Mark the table unavailable
  table.isAvailable = false;
  await table.save();

  res.status(201).json({ success: true, data: reservation });
});

/**
 * @desc    Get all reservations (optional filters: ?status=confirmed&date=YYYY-MM-DD)
 * @route   GET /api/reservations
 * @access  Private (Admin)
 */
const getReservations = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.date) {
    const d = new Date(req.query.date);
    d.setUTCHours(0, 0, 0, 0);
    filter.reservationDate = d;
  }

  const reservations = await Reservation.find(filter)
    .populate('tableId', 'tableNumber capacity')
    .sort({ reservationDate: 1, reservationTime: 1 });

  res.status(200).json({ success: true, count: reservations.length, data: reservations });
});

/**
 * @desc    Cancel/delete a reservation and free the table
 * @route   DELETE /api/reservations/:id
 * @access  Private (Admin)
 */
const deleteReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) throw new ApiError(404, 'Reservation not found');

  await reservation.deleteOne();

  // Free the table only if it has no other confirmed reservations
  const otherConfirmed = await Reservation.exists({
    tableId: reservation.tableId,
    status: 'confirmed',
  });

  if (!otherConfirmed) {
    await Table.findByIdAndUpdate(reservation.tableId, { isAvailable: true });
  }

  res.status(200).json({ success: true, message: 'Reservation deleted', data: reservation });
});

module.exports = { createReservation, getReservations, deleteReservation };
