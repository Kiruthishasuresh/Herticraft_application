const express = require('express');
const router = express.Router();
const { getProductReviews, createReview, deleteReview, getAllReviews, moderateReview } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

router.get('/product/:productId', getProductReviews);
router.post('/product/:productId', protect, authorize('buyer'), createReview);
router.delete('/:id', protect, deleteReview);
router.get('/all', protect, authorize('admin'), getAllReviews);
router.put('/:id/moderate', protect, authorize('admin'), moderateReview);

module.exports = router;
