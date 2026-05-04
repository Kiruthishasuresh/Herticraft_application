const express = require('express');
const router = express.Router();
const { getSellerSalesReport, getSellerProductReport, getSellerInventoryReport, getSellerDashboardStats, getAdminSalesReport, getAdminSellerPerformance, getAdminProductReport, getAdminReviewReport } = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/auth');

// Seller reports
router.get('/seller/stats', protect, authorize('seller'), getSellerDashboardStats);
router.get('/seller/sales', protect, authorize('seller'), getSellerSalesReport);
router.get('/seller/products', protect, authorize('seller'), getSellerProductReport);
router.get('/seller/inventory', protect, authorize('seller'), getSellerInventoryReport);

// Admin reports
router.get('/admin/sales', protect, authorize('admin'), getAdminSalesReport);
router.get('/admin/sellers', protect, authorize('admin'), getAdminSellerPerformance);
router.get('/admin/products', protect, authorize('admin'), getAdminProductReport);
router.get('/admin/reviews', protect, authorize('admin'), getAdminReviewReport);

module.exports = router;
