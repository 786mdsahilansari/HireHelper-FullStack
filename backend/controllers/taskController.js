const Task = require('../models/Task');
const ActivityLog = require('../models/ActivityLog');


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
      imageUrl,
      locationCoordinates // [long, lat]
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
      locationCoordinates: locationCoordinates ? {
        type: 'Point',
        coordinates: Array.isArray(locationCoordinates) ? locationCoordinates : JSON.parse(locationCoordinates)
      } : { type: 'Point', coordinates: [0, 0] },
      status: 'active'
    });

    // Populate user details
    await task.populate('user', 'name email');

    // Send email notification
    try {
      const { sendTaskCreatedEmail } = require('../utils/sendEmail');
      await sendTaskCreatedEmail(task.user.email, task.user.name, task.title);
    } catch (emailError) {
      console.error('Error sending task created email:', emailError);
    }

    // Create activity log
    try {
      await ActivityLog.create({
        user: req.user.id,
        action: 'task_created',
        details: `Created task: ${title}`,
        metadata: { taskId: task._id, taskTitle: title }
      });
    } catch (logError) {
      console.error('Error creating activity log:', logError);
    }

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
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const tasks = await Task.find({ user: req.user.id })
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Task.countDocuments({ user: req.user.id });

    res.status(200).json({
      success: true,
      count: tasks.length,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      },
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
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Get all active tasks NOT created by the logged-in user
    const tasks = await Task.find({
      user: { $ne: req.user.id },
      status: 'active'
    })
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Task.countDocuments({
      user: { $ne: req.user.id },
      status: 'active'
    });

    res.status(200).json({
      success: true,
      count: tasks.length,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      },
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
      .populate('user', 'name email')
      .lean();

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

    // Create activity log
    try {
      console.log("Activity log creating for task:", title);


      await ActivityLog.create({
        user: req.user.id,
        action: 'task_updated',
        details: `Updated task: ${task.title}`,
        metadata: { taskId: task._id, taskTitle: task.title }
      });
    } catch (logError) {
      console.error('Error creating activity log:', logError);
    }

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

// @desc    Mark task as completed
// @route   PUT /api/tasks/:id/complete
exports.completeTask = async (req, res) => {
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
        message: 'Not authorized to complete this task'
      });
    }

    if (task.status !== 'accepted') {
      return res.status(400).json({
        success: false,
        message: 'Only accepted tasks can be marked as completed'
      });
    }

    task.status = 'completed';
    await task.save();
    await task.populate('user', 'name email');

    // Send email notification
    try {
      const { sendTaskCompletedEmail } = require('../utils/sendEmail');
      await sendTaskCompletedEmail(task.user.email, task.user.name, task.title);
    } catch (emailError) {
      console.error('Error sending task completed email:', emailError);
    }

    // Create activity log
    try {
      await ActivityLog.create({
        user: req.user.id,
        action: 'task_completed',
        details: `Completed task: ${task.title}`,
        metadata: { taskId: task._id, taskTitle: task.title }
      });
    } catch (logError) {
      console.error('Error creating activity log:', logError);
    }

    res.status(200).json({
      success: true,
      message: 'Task marked as completed',
      task
    });
  } catch (error) {
    console.error('Complete task error:', error);
    res.status(500).json({
      success: false,
      message: 'Error completing task',
      error: error.message
    });
  }
};








// @desc    Delete a task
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
// @desc    Get nearby tasks
// @route   GET /api/tasks/nearby
exports.getNearbyTasks = async (req, res) => {
  try {
    const { lat, lng, distance = 10 } = req.query; // distance in km

    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        message: 'Please provide latitude and longitude'
      });
    }

    const tasks = await Task.find({
      status: 'active',
      user: { $ne: req.user.id },
      locationCoordinates: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: parseInt(distance) * 1000 // Convert km to meters
        }
      }
    })
      .populate('user', 'name email')
      .limit(20)
      .lean();

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks
    });
  } catch (error) {
    console.error('Get nearby tasks error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching nearby tasks',
      error: error.message
    });
  }
};
