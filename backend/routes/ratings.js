const express = require('express');
const router = express.Router();
const { createRating, getHelperReviews } = require('../controllers/ratingController');
const protect = require('../middleware/auth');

router.use(protect);

router.post('/', createRating);
router.get('/helper/:helperId', getHelperReviews);

module.exports = router;
