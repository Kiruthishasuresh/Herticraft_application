const Review = require('../models/Review');
const Product = require('../models/Product');
const ActivityLog = require('../models/ActivityLog');

exports.getProductReviews = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const total = await Review.countDocuments({ product: req.params.productId, isApproved: true });
    const reviews = await Review.find({ product: req.params.productId, isApproved: true })
      .populate('user', 'name avatar').sort({ createdAt: -1 }).skip(skip).limit(limit);
    res.json({ reviews, page, pages: Math.ceil(total / limit), total });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.createReview = async (req, res) => {
  try {
    const { rating, title, comment } = req.body;
    const product = await Product.findById(req.params.productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    const existing = await Review.findOne({ product: req.params.productId, user: req.user._id });
    if (existing) return res.status(400).json({ message: 'You have already reviewed this product' });
    const review = await Review.create({ product: req.params.productId, user: req.user._id, rating, title, comment });
    await ActivityLog.create({ user: req.user._id, action: 'REVIEW_CREATED', details: `Review for product ${product.name}`, entityType: 'review', entityId: review._id });
    res.status(201).json({ review, message: 'Review added successfully' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });
    await Review.findByIdAndDelete(req.params.id);
    res.json({ message: 'Review deleted' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.getAllReviews = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const total = await Review.countDocuments();
    const reviews = await Review.find().populate('user', 'name email').populate('product', 'name').sort({ createdAt: -1 }).skip(skip).limit(limit);
    res.json({ reviews, page, pages: Math.ceil(total / limit), total });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.moderateReview = async (req, res) => {
  try {
    const review = await Review.findByIdAndUpdate(req.params.id, { isApproved: req.body.isApproved }, { new: true });
    if (!review) return res.status(404).json({ message: 'Review not found' });
    res.json({ review });
  } catch (error) { res.status(500).json({ message: error.message }); }
};
