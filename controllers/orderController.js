const Order = require('../models/Order');
const Menu = require('../models/Menu');
const Table = require('../models/Table');
const Inventory = require('../models/Inventory');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Place a new order
 * @route   POST /api/orders
 * @access  Public
 *
 * Business logic:
 *  1. Validate the table and every menu item.
 *  2. Calculate totalPrice automatically from current menu prices.
 *  3. Aggregate the ingredients needed for the whole order and
 *     verify inventory has enough stock — otherwise reject with 400.
 *  4. Deduct the used ingredients from inventory.
 *  5. Save the order with price snapshots per line item.
 */
const createOrder = asyncHandler(async (req, res) => {
  const { tableId, items } = req.body;

  // 1. Table must exist
  const table = await Table.findById(tableId);
  if (!table) throw new ApiError(404, 'Table not found');

  // Load all referenced menu items in one query
  const menuIds = items.map((i) => i.menuItem);
  const menuDocs = await Menu.find({ _id: { $in: menuIds } });
  const menuMap = new Map(menuDocs.map((m) => [m._id.toString(), m]));

  let totalPrice = 0;
  const orderItems = [];
  // requiredStock: inventoryItemId -> total quantity this order consumes
  const requiredStock = new Map();

  for (const line of items) {
    const menu = menuMap.get(line.menuItem);

    if (!menu) throw new ApiError(404, `Menu item not found: ${line.menuItem}`);
    if (!menu.available) throw new ApiError(400, `"${menu.name}" is currently unavailable`);

    // 2. Auto price calculation (never trust client-sent prices)
    totalPrice += menu.price * line.quantity;

    orderItems.push({
      menuItem: menu._id,
      name: menu.name,
      price: menu.price,
      quantity: line.quantity,
    });

    // 3a. Aggregate ingredient requirements across all order lines
    for (const ing of menu.ingredients) {
      const key = ing.inventoryItem.toString();
      const needed = ing.quantityRequired * line.quantity;
      requiredStock.set(key, (requiredStock.get(key) || 0) + needed);
    }
  }

  // 3b. Check inventory sufficiency BEFORE deducting anything
  const inventoryIds = [...requiredStock.keys()];
  const inventoryDocs = await Inventory.find({ _id: { $in: inventoryIds } });
  const inventoryMap = new Map(inventoryDocs.map((d) => [d._id.toString(), d]));

  const shortages = [];
  for (const [invId, needed] of requiredStock) {
    const stock = inventoryMap.get(invId);
    if (!stock) {
      shortages.push(`Inventory item ${invId} not found`);
    } else if (stock.quantity < needed) {
      shortages.push(
        `Insufficient stock for "${stock.itemName}": need ${needed} ${stock.unit}, have ${stock.quantity} ${stock.unit}`
      );
    }
  }

  if (shortages.length > 0) {
    throw new ApiError(400, `Order rejected due to inventory shortage. ${shortages.join('; ')}`);
  }

  // 4. Deduct stock (atomic per document via $inc)
  await Promise.all(
    [...requiredStock.entries()].map(([invId, needed]) =>
      Inventory.findByIdAndUpdate(invId, {
        $inc: { quantity: -needed },
        $set: { updatedAt: Date.now() },
      })
    )
  );

  // 5. Round to 2 decimals to avoid floating point artifacts
  totalPrice = Math.round(totalPrice * 100) / 100;

  const order = await Order.create({
    tableId,
    items: orderItems,
    totalPrice,
  });

  res.status(201).json({ success: true, data: order });
});

/**
 * @desc    Get all orders (optional filters: ?orderStatus=pending&paymentStatus=unpaid)
 * @route   GET /api/orders
 * @access  Private (Admin)
 */
const getOrders = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.orderStatus) filter.orderStatus = req.query.orderStatus;
  if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;

  const orders = await Order.find(filter)
    .populate('tableId', 'tableNumber')
    .populate('items.menuItem', 'name category')
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, count: orders.length, data: orders });
});

/**
 * @desc    Update order status / payment status
 * @route   PUT /api/orders/:id
 * @access  Private (Admin)
 *
 * Only orderStatus and paymentStatus can be changed here —
 * items and totals are immutable after the order is placed.
 */
const updateOrder = asyncHandler(async (req, res) => {
  const { orderStatus, paymentStatus } = req.body;

  const updates = {};
  if (orderStatus) updates.orderStatus = orderStatus;
  if (paymentStatus) updates.paymentStatus = paymentStatus;

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, 'Provide orderStatus and/or paymentStatus to update');
  }

  const order = await Order.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  if (!order) throw new ApiError(404, 'Order not found');

  res.status(200).json({ success: true, data: order });
});

module.exports = { createOrder, getOrders, updateOrder };
