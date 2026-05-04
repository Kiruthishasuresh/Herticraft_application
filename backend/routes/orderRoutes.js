const express = require('express');
const router = express.Router();
const { createOrder, getMyOrders, getOrder, getSellerOrders, updateOrderStatus, getAllOrders } = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.route('/').post(protect, authorize('buyer'), createOrder).get(protect, authorize('admin'), getAllOrders);
router.get('/my', protect, getMyOrders);
router.get('/seller/me', protect, authorize('seller'), getSellerOrders);
router.get('/:id', protect, getOrder);
router.put('/:id/status', protect, authorize('seller', 'admin'), updateOrderStatus);

module.exports = router;
