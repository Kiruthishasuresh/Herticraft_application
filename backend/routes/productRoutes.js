const express = require('express');
const router = express.Router();
const { getProducts, getProduct, createProduct, updateProduct, deleteProduct, getMyProducts, getFeaturedProducts, getCategories } = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');

router.get('/featured', getFeaturedProducts);
router.get('/categories/list', getCategories);
router.get('/seller/me', protect, authorize('seller'), getMyProducts);
router.route('/').get(getProducts).post(protect, authorize('seller'), createProduct);
router.route('/:id').get(getProduct).put(protect, authorize('seller', 'admin'), updateProduct).delete(protect, authorize('seller', 'admin'), deleteProduct);

module.exports = router;
