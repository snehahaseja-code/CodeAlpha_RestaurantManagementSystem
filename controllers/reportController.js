const Order = require('../models/Order');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Daily sales report
 * @route   GET /api/reports/daily-sales?date=YYYY-MM-DD
 * @access  Private (Admin)
 *
 * Defaults to today when no date is given.
 * Only PAID orders count as sales. Uses an aggregation pipeline
 * to compute totals and a per-item breakdown in the database.
 */
const getDailySales = asyncHandler(async (req, res) => {
  // Build the [startOfDay, endOfDay) window
  const target = req.query.date ? new Date(req.query.date) : new Date();
  const start = new Date(target);
  start.setUTCHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);

  // Summary: total revenue + order count for the day
  const summary = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: start, $lt: end },
        paymentStatus: 'paid',
      },
    },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$totalPrice' },
        totalOrders: { $sum: 1 },
        averageOrderValue: { $avg: '$totalPrice' },
      },
    },
  ]);

  // Breakdown: quantity and revenue per menu item
  const itemBreakdown = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: start, $lt: end },
        paymentStatus: 'paid',
      },
    },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.name',
        quantitySold: { $sum: '$items.quantity' },
        revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
      },
    },
    { $sort: { revenue: -1 } },
    { $project: { _id: 0, item: '$_id', quantitySold: 1, revenue: 1 } },
  ]);

  const stats = summary[0] || { totalRevenue: 0, totalOrders: 0, averageOrderValue: 0 };

  res.status(200).json({
    success: true,
    data: {
      date: start.toISOString().split('T')[0],
      totalRevenue: Math.round(stats.totalRevenue * 100) / 100,
      totalOrders: stats.totalOrders,
      averageOrderValue: Math.round((stats.averageOrderValue || 0) * 100) / 100,
      itemBreakdown,
    },
  });
});

module.exports = { getDailySales };
