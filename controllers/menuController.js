const Menu = require('../models/Menu');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Get all menu items (optional filters: ?category=...&available=true)
 * @route   GET /api/menu
 * @access  Public
 */
const getMenu = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.category) filter.category = req.query.category;
  if (req.query.available !== undefined) filter.available = req.query.available === 'true';

  const items = await Menu.find(filter)
    .populate('ingredients.inventoryItem', 'itemName unit')
    .sort({ category: 1, name: 1 });

  res.status(200).json({ success: true, count: items.length, data: items });
});

/**
 * @desc    Create a new menu item
 * @route   POST /api/menu
 * @access  Private (Admin)
 */
const createMenuItem = asyncHandler(async (req, res) => {
  const { name, description, category, price, available, ingredients } = req.body;

  const item = await Menu.create({
    name,
    description,
    category,
    price,
    available,
    ingredients,
  });

  res.status(201).json({ success: true, data: item });
});

/**
 * @desc    Update a menu item
 * @route   PUT /api/menu/:id
 * @access  Private (Admin)
 */
const updateMenuItem = asyncHandler(async (req, res) => {
  const item = await Menu.findByIdAndUpdate(req.params.id, req.body, {
    new: true, // return the updated document
    runValidators: true, // apply schema validation on update
  });

  if (!item) throw new ApiError(404, 'Menu item not found');

  res.status(200).json({ success: true, data: item });
});

/**
 * @desc    Delete a menu item
 * @route   DELETE /api/menu/:id
 * @access  Private (Admin)
 */
const deleteMenuItem = asyncHandler(async (req, res) => {
  const item = await Menu.findByIdAndDelete(req.params.id);

  if (!item) throw new ApiError(404, 'Menu item not found');

  res.status(200).json({ success: true, message: 'Menu item deleted', data: item });
});

module.exports = { getMenu, createMenuItem, updateMenuItem, deleteMenuItem };
