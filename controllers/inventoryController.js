const Inventory = require('../models/Inventory');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Get all inventory items
 * @route   GET /api/inventory
 * @access  Private (Admin)
 */
const getInventory = asyncHandler(async (req, res) => {
  const items = await Inventory.find().sort({ itemName: 1 });
  res.status(200).json({ success: true, count: items.length, data: items });
});

/**
 * @desc    Update an inventory item (restock, adjust minimum level, etc.)
 * @route   PUT /api/inventory/:id
 * @access  Private (Admin)
 */
const updateInventory = asyncHandler(async (req, res) => {
  const { quantity, minimumStockLevel, unit, itemName } = req.body;

  const updates = { updatedAt: Date.now() };
  if (quantity !== undefined) updates.quantity = quantity;
  if (minimumStockLevel !== undefined) updates.minimumStockLevel = minimumStockLevel;
  if (unit !== undefined) updates.unit = unit;
  if (itemName !== undefined) updates.itemName = itemName;

  const item = await Inventory.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  if (!item) throw new ApiError(404, 'Inventory item not found');

  res.status(200).json({ success: true, data: item });
});

/**
 * @desc    Low stock alert — items at or below their minimum stock level
 * @route   GET /api/inventory/low-stock
 * @access  Private (Admin)
 *
 * Uses $expr to compare two fields of the same document.
 */
const getLowStock = asyncHandler(async (req, res) => {
  const items = await Inventory.find({
    $expr: { $lte: ['$quantity', '$minimumStockLevel'] },
  }).sort({ quantity: 1 });

  res.status(200).json({
    success: true,
    count: items.length,
    message: items.length
      ? `${items.length} item(s) need restocking`
      : 'All items are sufficiently stocked',
    data: items,
  });
});

module.exports = { getInventory, updateInventory, getLowStock };
