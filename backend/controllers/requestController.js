const Request = require('../models/Request');
const Task = require('../models/Task');
const ActivityLog = require('../models/ActivityLog');
const { createNotification } = require('./notificationController');

// @desc    Create a new request to help with a task
// @route   POST /api/requests

exports.createRequest = async (req, res) => {
  try {
    const { taskId, message } = req.body;
    const applicantId = req.user.id;

    // Validate taskId is provided
    if (!taskId) {
      return res.status(400).json({
        success: false,
        message: 'Task ID is required'
      });
    }

    // Find the task
    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Check if task is active
    if (task.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'This task is no longer accepting requests'
      });
    }

    // Prevent users from requesting their own tasks
    if (task.user.toString() === applicantId) {
      return res.status(400).json({
        success: false,
        message: 'You cannot request to help on your own task'
      });
    }

    // Check if user already requested this task
    const existingRequest = await Request.findOne({
      task: taskId,
      applicant: applicantId
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: 'You have already requested to help with this task'
      });
    }

    // Create the request
    const request = await Request.create({
      task: taskId,
      taskOwner: task.user,
      applicant: applicantId,
      message: message || '',
      status: 'pending'
    });

    // Populate fields for response
    await request.populate([
      { path: 'task', select: 'title description location startDate startTime' },
      { path: 'applicant', select: 'name email' },
      { path: 'taskOwner', select: 'name email' }
    ]);

    // Create notification for task owner
    try {
      await createNotification({
        recipient: task.user,
        type: 'new_request',
        request: request._id,
        task: taskId,
        actor: applicantId,
        message: `${request.applicant.name} wants to help with your task "${task.title}"`,
        io: req.app.get('io')
      });

      // Send email notification
      const { sendRequestReceivedEmail } = require('../utils/sendEmail');
      await sendRequestReceivedEmail(request.taskOwner.email, request.taskOwner.name, request.applicant.name, task.title);
    } catch (notifError) {
      console.error('Error creating notification/email:', notifError);
    }

    // Create activity log
    try {
      await ActivityLog.create({
        user: applicantId,
        action: 'request_sent',
        details: `Sent request for task: ${task.title}`,
        metadata: { taskId: task._id, requestId: request._id }
      });
    } catch (logError) {
      console.error('Error creating activity log:', logError);
    }

    res.status(201).json({
      success: true,
      message: 'Request sent successfully',
      request
    });
  } catch (error) {
    console.error('Create request error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating request',
      error: error.message
    });
  }
};


// @route   GET /api/requests/my-requests

exports.getMyRequests = async (req, res) => {
  try {
    const requests = await Request.find({ applicant: req.user.id })
      .populate('task', 'title description location startDate startTime endDate endTime imageUrl category')
      .populate('taskOwner', 'name email')
      .sort({ createdAt: -1 }); // Most recent first

    res.status(200).json({
      success: true,
      count: requests.length,
      requests
    });
  } catch (error) {
    console.error('Get my requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching requests',
      error: error.message
    });
  }
};

// @desc    Get all requests received on logged-in user's tasks
// @route   GET /api/requests/received

exports.getReceivedRequests = async (req, res) => {
  try {
    const requests = await Request.find({ taskOwner: req.user.id })
      .populate('task', 'title description location startDate startTime endDate endTime imageUrl category')
      .populate('applicant', 'name email')
      .sort({ createdAt: -1 }); // Most recent first

    res.status(200).json({
      success: true,
      count: requests.length,
      requests
    });
  } catch (error) {
    console.error('Get received requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching requests',
      error: error.message
    });
  }
};

// @desc    Update request status (accept/reject)
// @route   PUT /api/requests/:id

exports.updateRequestStatus = async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;

    // Validate status
    if (!status || !['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be "accepted" or "rejected"'
      });
    }

    // Find the request
    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // Check if user is the task owner
    if (request.taskOwner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this request'
      });
    }

    // Check if request is still pending
    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `This request has already been ${request.status}`
      });
    }

    // Update the request
    request.status = status;
    if (status === 'rejected' && rejectionReason) {
      request.rejectionReason = rejectionReason;
    }
    await request.save();

    // If request is accepted, update the task status and assignedHelper
    if (status === 'accepted') {
      const task = await Task.findById(request.task);
      if (task) {
        task.status = 'accepted';
        task.assignedHelper = request.applicant;
        await task.save();

        // Task updated successfully
      }
    }

    // Populate fields for response
    await request.populate([
      { path: 'task', select: 'title description location startDate startTime' },
      { path: 'applicant', select: 'name email' },
      { path: 'taskOwner', select: 'name email' }
    ]);

    // Create notification for applicant
    try {
      const notificationType = status === 'accepted' ? 'request_accepted' : 'request_rejected';
      const notificationMessage = status === 'accepted'
        ? `Your request to help with "${request.task.title}" was accepted`
        : `Your request to help with "${request.task.title}" was rejected`;

      await createNotification({
        recipient: request.applicant._id,
        type: notificationType,
        request: request._id,
        task: request.task._id,
        actor: req.user.id,
        message: notificationMessage,
        io: req.app.get('io')
      });

      if (status === 'accepted') {
        // Send email notification
        const { sendRequestAcceptedEmail } = require('../utils/sendEmail');
        await sendRequestAcceptedEmail(request.applicant.email, request.applicant.name, request.taskOwner.name, request.task.title);
      }
    } catch (notifError) {
      console.error('Error creating notification/email:', notifError);
    }

    // Create activity log
    try {
      await ActivityLog.create({
        user: req.user.id,
        action: status === 'accepted' ? 'request_accepted' : 'request_rejected',
        details: `${status === 'accepted' ? 'Accepted' : 'Rejected'} request from ${request.applicant.name} for task: ${request.task.title}`,
        metadata: { taskId: request.task._id, requestId: request._id, applicantId: request.applicant._id }
      });
    } catch (logError) {
      console.error('Error creating activity log:', logError);
    }

    res.status(200).json({
      success: true,
      message: `Request ${status} successfully`,
      request
    });
  } catch (error) {
    console.error('Update request error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating request',
      error: error.message
    });
  }
};


// @route   DELETE /api/requests/:id

exports.cancelRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // Check if user is the applicant
    if (request.applicant.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this request'
      });
    }

    // Can only cancel pending requests
    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel a request that has been ${request.status}`
      });
    }

    // Delete the request
    await request.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Request cancelled successfully'
    });
  } catch (error) {
    console.error('Cancel request error:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling request',
      error: error.message
    });
  }
};



exports.getTaskRequests = async (req, res) => {
  try {
    const taskId = req.params.taskId;

    // Find the task and verify ownership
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
        message: 'Not authorized to view requests for this task'
      });
    }

    // Get all requests for this task
    const requests = await Request.find({ task: taskId })
      .populate('applicant', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      requests
    });
  } catch (error) {
    console.error('Get task requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching task requests',
      error: error.message
    });
  }
};



