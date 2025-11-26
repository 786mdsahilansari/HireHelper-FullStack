const express = require('express');
const router = express.Router();
const {
  createTask,
  getMyTasks,
  getFeed,
  getTaskById,
  updateTask,
  deleteTask
} = require('../controllers/taskController');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// Task routes
router.post('/', createTask);              // Create a new task
router.get('/my-tasks', getMyTasks);        // Get logged-in user's tasks
router.get('/feed', getFeed);               // Get tasks from other users (feed)
router.get('/:id', getTaskById);            // Get single task by ID
router.put('/:id', updateTask);             // Update a task
router.delete('/:id', deleteTask);          // Delete a task

module.exports = router;








