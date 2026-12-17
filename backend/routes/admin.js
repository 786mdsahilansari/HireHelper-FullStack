const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAllUsers,
  getAllTasks,
  toggleBlockUser,
  deleteTask,
  getActivityLogs,
  getAllRatings
} = require('../controllers/adminController');
const protect = require('../middleware/auth');
const authorize = require('../middleware/authorize');

// All routes require authentication and admin role
router.get('/stats', protect, authorize('admin'), getDashboardStats);
router.get('/users', protect, authorize('admin'), getAllUsers);
router.get('/tasks', protect, authorize('admin'), getAllTasks);
router.get('/ratings', protect, authorize('admin'), getAllRatings);
router.get('/activity-logs', protect, authorize('admin'), getActivityLogs);
router.put('/users/:id/block', protect, authorize('admin'), toggleBlockUser);
router.delete('/tasks/:id', protect, authorize('admin'), deleteTask);

module.exports = router;
