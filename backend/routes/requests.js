const express = require('express');
const router = express.Router();
const {
  createRequest,
  getMyRequests,
  getReceivedRequests,
  updateRequestStatus,
  cancelRequest,
  getTaskRequests
} = require('../controllers/requestController');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// Request routes
router.post('/', createRequest);                           // Create a new request
router.get('/my-requests', getMyRequests);                 // Get requests I sent
router.get('/received', getReceivedRequests);              // Get requests on my tasks
router.get('/task/:taskId', getTaskRequests);              // Get requests for specific task
router.put('/:id', updateRequestStatus);                   // Accept/reject request (task owner)
router.delete('/:id', cancelRequest);                      // Cancel request (applicant)

module.exports = router;



