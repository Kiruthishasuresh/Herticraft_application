const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Review = require('../models/Review');

// --- SELLER REPORTS ---
exports.getSellerSalesReport = async (req, res) => {
  try {
    const { startDate, endDate, period } = req.query;
    const match = { 'items.seller': req.user._id, isPaid: true };
    if (startDate && endDate) { match.createdAt = { $gte: new Date(startDate), $lte: new Date(endDate) }; }

    let groupBy = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };
    if (period === 'monthly') groupBy = { $dateToString: { format: '%Y-%m', date: '$createdAt' } };
    if (period === 'yearly') groupBy = { $dateToString: { format: '%Y', date: '$createdAt' } };

    const sales = await Order.aggregate([
      { $match: match }, { $unwind: '$items' }, { $match: { 'items.seller': req.user._id } },
      { $group: { _id: groupBy, totalSales: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }, orderCount: { $sum: 1 }, itemsSold: { $sum: '$items.quantity' } } },
      { $sort: { _id: 1 } }
    ]);

    const summary = await Order.aggregate([
      { $match: match }, { $unwind: '$items' }, { $match: { 'items.seller': req.user._id } },
      { $group: { _id: null, totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }, totalOrders: { $sum: 1 }, totalItems: { $sum: '$items.quantity' } } }
    ]);

    res.json({ sales, summary: summary[0] || { totalRevenue: 0, totalOrders: 0, totalItems: 0 } });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.getSellerProductReport = async (req, res) => {
  try {
    const products = await Product.find({ seller: req.user._id }).select('name price stock averageRating numReviews category');
    const productSales = await Order.aggregate([
      { $unwind: '$items' }, { $match: { 'items.seller': req.user._id, isPaid: true } },
      { $group: { _id: '$items.product', totalSold: { $sum: '$items.quantity' }, totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } }
    ]);
    const salesMap = {};
    productSales.forEach(s => { salesMap[s._id.toString()] = s; });
    const report = products.map(p => ({ ...p.toObject(), totalSold: salesMap[p._id.toString()]?.totalSold || 0, totalRevenue: salesMap[p._id.toString()]?.totalRevenue || 0 }));
    res.json({ report });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.getSellerInventoryReport = async (req, res) => {
  try {
    const products = await Product.find({ seller: req.user._id }).select('name stock price category isActive');
    const lowStock = products.filter(p => p.stock < 10);
    const outOfStock = products.filter(p => p.stock === 0);
    res.json({ products, lowStock, outOfStock, total: products.length });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// --- ADMIN REPORTS ---
exports.getAdminSalesReport = async (req, res) => {
  try {
    const { startDate, endDate, period, sellerId } = req.query;
    const match = { isPaid: true };
    if (startDate && endDate) match.createdAt = { $gte: new Date(startDate), $lte: new Date(endDate) };
    if (sellerId) match['items.seller'] = require('mongoose').Types.ObjectId(sellerId);

    let groupBy = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };
    if (period === 'monthly') groupBy = { $dateToString: { format: '%Y-%m', date: '$createdAt' } };
    if (period === 'yearly') groupBy = { $dateToString: { format: '%Y', date: '$createdAt' } };

    const sales = await Order.aggregate([
      { $match: match },
      { $group: { _id: groupBy, totalSales: { $sum: '$totalPrice' }, orderCount: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    const summary = await Order.aggregate([
      { $match: match },
      { $group: { _id: null, totalRevenue: { $sum: '$totalPrice' }, totalOrders: { $sum: 1 }, avgOrderValue: { $avg: '$totalPrice' } } }
    ]);
    res.json({ sales, summary: summary[0] || { totalRevenue: 0, totalOrders: 0, avgOrderValue: 0 } });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.getAdminSellerPerformance = async (req, res) => {
  try {
    const sellers = await User.find({ role: 'seller' }).select('name email shopName isApproved createdAt');
    const sellerSales = await Order.aggregate([
      { $unwind: '$items' }, { $match: { isPaid: true } },
      { $group: { _id: '$items.seller', totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }, totalOrders: { $sum: 1 }, itemsSold: { $sum: '$items.quantity' } } }
    ]);
    const salesMap = {};
    sellerSales.forEach(s => { salesMap[s._id?.toString()] = s; });
    const report = sellers.map(s => ({ ...s.toObject(), totalRevenue: salesMap[s._id.toString()]?.totalRevenue || 0, totalOrders: salesMap[s._id.toString()]?.totalOrders || 0, itemsSold: salesMap[s._id.toString()]?.itemsSold || 0, productCount: 0 }));
    // Get product counts
    const productCounts = await Product.aggregate([{ $group: { _id: '$seller', count: { $sum: 1 } } }]);
    productCounts.forEach(pc => { const seller = report.find(r => r._id.toString() === pc._id?.toString()); if (seller) seller.productCount = pc.count; });
    res.json({ report });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.getAdminProductReport = async (req, res) => {
  try {
    const { category, sellerId } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (sellerId) filter.seller = sellerId;
    const products = await Product.find(filter).populate('seller', 'name shopName').select('name price stock category averageRating numReviews isActive');
    res.json({ report: products, total: products.length });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.getAdminReviewReport = async (req, res) => {
  try {
    const stats = await Review.aggregate([
      { $group: { _id: '$rating', count: { $sum: 1 } } }, { $sort: { _id: 1 } }
    ]);
    const total = await Review.countDocuments();
    const avg = await Review.aggregate([{ $group: { _id: null, avg: { $avg: '$rating' } } }]);
    const recent = await Review.find().populate('user', 'name').populate('product', 'name').sort({ createdAt: -1 }).limit(20);
    res.json({ stats, total, averageRating: avg[0]?.avg || 0, recentReviews: recent });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// --- SELLER DASHBOARD STATS ---
exports.getSellerDashboardStats = async (req, res) => {
  try {
    const [totalProducts, totalOrders, revenueResult] = await Promise.all([
      Product.countDocuments({ seller: req.user._id }),
      Order.countDocuments({ 'items.seller': req.user._id }),
      Order.aggregate([{ $unwind: '$items' }, { $match: { 'items.seller': req.user._id, isPaid: true } }, { $group: { _id: null, total: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } }])
    ]);
    const lowStock = await Product.countDocuments({ seller: req.user._id, stock: { $lt: 10, $gt: 0 } });
    const outOfStock = await Product.countDocuments({ seller: req.user._id, stock: 0 });
    res.json({ totalProducts, totalOrders, totalRevenue: revenueResult[0]?.total || 0, lowStock, outOfStock });
  } catch (error) { res.status(500).json({ message: error.message }); }
};
