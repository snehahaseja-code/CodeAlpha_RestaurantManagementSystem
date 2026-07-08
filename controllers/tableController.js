const Table = require('../models/Table');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Get all tables (optional filter: ?isAvailable=true)
 * @route   GET /api/tables
 * @access  Public
 */
const getTables = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.isAvailable !== undefined) {
    filter.isAvailable = req.query.isAvailable === 'true';
  }

  const tables = await Table.find(filter).sort({ tableNumber: 1 });

  res.status(200).json({ success: true, count: tables.length, data: tables });
});

/**
 * @desc    Create a new table
 * @route   POST /api/tables
 * @access  Private (Admin)
 */
const createTable = asyncHandler(async (req, res) => {
  const { tableNumber, capacity, isAvailable } = req.body;

  const table = await Table.create({ tableNumber, capacity, isAvailable });

  res.status(201).json({ success: true, data: table });
});

module.exports = { getTables, createTable };
