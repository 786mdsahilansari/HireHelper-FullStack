const Rating = require('../models/Rating');
const Task = require('../models/Task');
const ActivityLog = require('../models/ActivityLog');

// @desc    Create a new rating
// @route   POST /api/ratings
exports.createRating = async (req, res) => {
  try {
    const { taskId, rating, review } = req.body;

    if (!taskId || !rating || !review) {
      return res.status(400).json({
        success: false,
        message: 'Please provide taskId, rating and review'
      });
    }

    const task = await Task.findById(taskId);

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
        message: 'Only the task owner can rate the helper'
      });
    }

    // Check if task is completed
    if (task.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'You can only rate after the task is completed'
      });
    }

    // Check if there's an assigned helper
    if (!task.assignedHelper) {
      return res.status(400).json({
        success: false,
        message: 'No helper was assigned to this task'
      });
    }

    // Check if already rated
    const existingRating = await Rating.findOne({ task: taskId, user: req.user.id });
    if (existingRating) {
      return res.status(400).json({
        success: false,
        message: 'You have already rated this task'
      });
    }

    const newRating = await Rating.create({
      task: taskId,
      user: req.user.id,
      helper: task.assignedHelper,
      rating,
      review
    });

    // Create activity log
    await ActivityLog.create({
      user: req.user.id,
      action: 'rating_created',
      details: `Rated helper for task: ${task.title}`,
      metadata: { taskId, helperId: task.assignedHelper, rating }
    });

    res.status(201).json({
      success: true,
      message: 'Rating submitted successfully',
      rating: newRating
    });
  } catch (error) {
    console.error('Create rating error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating rating',
      error: error.message
    });
  }
};

// @desc    Get reviews for a helper
// @route   GET /api/ratings/helper/:helperId
exports.getHelperReviews = async (req, res) => {
  try {
    const reviews = await Rating.find({ helper: req.params.helperId })
      .populate('user', 'name')
      .populate('task', 'title')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: reviews.length,
      reviews
    });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching reviews',
      error: error.message
    });
  }
};
