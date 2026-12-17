const express = require('express');
const router = express.Router();
const { createCheckoutSession, createPaymentIntent, verifyPayment } = require('../controllers/paymentController');
const protect = require('../middleware/auth');

router.use(protect);

router.post('/create-checkout-session', createCheckoutSession);
router.post('/create-payment-intent', createPaymentIntent);
router.post('/verify', verifyPayment);

module.exports = router;
