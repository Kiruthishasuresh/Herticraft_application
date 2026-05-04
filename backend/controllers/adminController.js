const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');
const ActivityLog = require('../models/ActivityLog');

// --- USER MANAGEMENT ---
exports.getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    const total = await User.countDocuments(filter);
    const users = await User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit);
    res.json({ users, page, pages: Math.ceil(total / limit), total });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.updateUser = async (req, res) => {
  try {
    const { isActive, isApproved, role } = req.body;
    const update = {};
    if (typeof isActive === 'boolean') update.isActive = isActive;
    if (typeof isApproved === 'boolean') update.isApproved = isApproved;
    if (role) update.role = role;
    const user = await User.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!user) return res.status(404).json({ message: 'User not found' });
    await ActivityLog.create({ user: req.user._id, action: 'ADMIN_USER_UPDATE', details: `Updated user ${user.email}`, entityType: 'user', entityId: user._id });
    res.json({ user });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    await ActivityLog.create({ user: req.user._id, action: 'ADMIN_USER_DELETE', details: `Deleted user ${user.email}`, entityType: 'user', entityId: user._id, severity: 'warning' });
    res.json({ message: 'User deleted' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// --- SELLER MANAGEMENT ---
exports.getPendingSellers = async (req, res) => {
  try {
    const sellers = await User.find({ role: 'seller', isApproved: false });
    res.json({ sellers });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.approveSeller = async (req, res) => {
  try {
    const seller = await User.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true });
    if (!seller) return res.status(404).json({ message: 'Seller not found' });
    await ActivityLog.create({ user: req.user._id, action: 'SELLER_APPROVED', details: `Approved seller ${seller.email}`, entityType: 'user', entityId: seller._id });
    res.json({ seller, message: 'Seller approved' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// --- PLATFORM ANALYTICS ---
exports.getDashboardStats = async (req, res) => {
  try {
    const [totalUsers, totalSellers, totalProducts, totalOrders, totalRevenue, recentOrders, recentLogs] = await Promise.all([
      User.countDocuments({ role: 'buyer' }),
      User.countDocuments({ role: 'seller' }),
      Product.countDocuments(),
      Order.countDocuments(),
      Order.aggregate([{ $group: { _id: null, total: { $sum: '$totalPrice' } } }]),
      Order.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name'),
      ActivityLog.find().sort({ createdAt: -1 }).limit(10).populate('user', 'name')
    ]);
    res.json({
      stats: { totalUsers, totalSellers, totalProducts, totalOrders, totalRevenue: totalRevenue[0]?.total || 0 },
      recentOrders, recentLogs
    });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// --- ACTIVITY LOGS ---
exports.getActivityLogs = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const filter = {};
    if (req.query.severity) filter.severity = req.query.severity;
    if (req.query.action) filter.action = { $regex: req.query.action, $options: 'i' };
    const total = await ActivityLog.countDocuments(filter);
    const logs = await ActivityLog.find(filter).populate('user', 'name email').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit);
    res.json({ logs, page, pages: Math.ceil(total / limit), total });
  } catch (error) { res.status(500).json({ message: error.message }); }
};
