const express = require('express');
const router = express.Router();
const { getAllUsers, updateUser, deleteUser, getPendingSellers, approveSeller, getDashboardStats, getActivityLogs } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));
router.get('/stats', getDashboardStats);
router.get('/users', getAllUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.get('/sellers/pending', getPendingSellers);
router.put('/sellers/:id/approve', approveSeller);
router.get('/logs', getActivityLogs);

module.exports = router;
