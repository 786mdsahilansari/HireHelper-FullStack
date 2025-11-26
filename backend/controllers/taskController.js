const Task = require('../models/Task');


// @route   POST /api/tasks

exports.createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      location,
      startDate,
      startTime,
      endDate,
      endTime,
      category,
      imageUrl
    } = req.body;

    // Validation
    if (!title || !description || !location || !startDate || !startTime) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, description, location, start date, and start time'
      });
    }

    // Validate end date/time if provided
    if (endDate && endTime) {
      const startDateTime = new Date(`${startDate}T${startTime}`);
      const endDateTime = new Date(`${endDate}T${endTime}`);
      
      if (endDateTime <= startDateTime) {
        return res.status(400).json({
          success: false,
          message: 'End date/time must be after start date/time'
        });
      }
    }

    // Create task
    const task = await Task.create({
      user: req.user.id, // From auth middleware
      title,
      description,
      location,
      startDate,
      startTime,
      endDate: endDate || null,
      endTime: endTime || null,
      category: category || '',
      imageUrl: imageUrl || null,
      status: 'active'
    });

    // Populate user details
    await task.populate('user', 'name email');

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      task
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating task',
      error: error.message
    });
  }
};


// @route   GET /api/tasks/my-tasks

exports.getMyTasks = async (req, res) => {
  try {
    // Get tasks created by the logged-in user
    const tasks = await Task.find({ user: req.user.id })
      .populate('user', 'name email')
      .sort({ createdAt: -1 }); // Most recent first

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks
    });
  } catch (error) {
    console.error('Get my tasks error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching tasks',
      error: error.message
    });
  }
};

// @route   GET /api/tasks/feed

exports.getFeed = async (req, res) => {
  try {
    // Get all active tasks NOT created by the logged-in user
    const tasks = await Task.find({ 
      user: { $ne: req.user.id }, // $ne = "not equal" - exclude user's own tasks
      status: 'active' // Only show active tasks
    })
      .populate('user', 'name email') // Include task creator's details
      .sort({ createdAt: -1 }); // Most recent first

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks
    });
  } catch (error) {
    console.error('Get feed error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching feed',
      error: error.message
    });
  }
};


// @route   GET /api/tasks/:id

exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('user', 'name email');

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    res.status(200).json({
      success: true,
      task
    });
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching task',
      error: error.message
    });
  }
};


exports.updateTask = async (req, res) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Check if user is the task owner
    if (task.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this task'
      });
    }

    // Validate end date/time if being updated
    if (req.body.endDate && req.body.endTime) {
      const startDateTime = new Date(`${req.body.startDate || task.startDate}T${req.body.startTime || task.startTime}`);
      const endDateTime = new Date(`${req.body.endDate}T${req.body.endTime}`);
      
      if (endDateTime <= startDateTime) {
        return res.status(400).json({
          success: false,
          message: 'End date/time must be after start date/time'
        });
      }
    }

    // Update task
    task = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    ).populate('user', 'name email');

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      task
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating task',
      error: error.message
    });
  }
};

//   Delete a task
// @route   DELETE /api/tasks/:id
  
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Check if user is the task owner
    if (task.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this task'
      });
    }

    await task.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting task',
      error: error.message
    });
  }
};








