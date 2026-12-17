const express = require('express');
const router = express.Router();
const {
  createTask,
  getMyTasks,
  getFeed,
  getNearbyTasks,
  getTaskById,
  updateTask,
  deleteTask,
  completeTask
} = require('../controllers/taskController');
const protect = require('../middleware/auth');

// All routes require authentication
router.use(protect);

router.post('/', createTask);
router.get('/my-tasks', getMyTasks);
router.get('/feed', getFeed);
router.get('/nearby', getNearbyTasks);
router.get('/:id', getTaskById);
router.put('/:id', updateTask);
router.put('/:id/complete', completeTask);
router.delete('/:id', deleteTask);

module.exports = router;
