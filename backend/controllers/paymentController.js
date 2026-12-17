const Stripe = require('stripe');

// Initialize stripe safely
let stripe = null;
if (process.env.STRIPE_SECRET_KEY) {
      stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
} else {
      console.error("Stripe secret key missing in environment variables. Payment features will be disabled.");
}

const Payment = require('../models/Payment');
const Task = require('../models/Task');
const ActivityLog = require('../models/ActivityLog');
const { sendPaymentSuccessEmail } = require('../utils/sendEmail');
const { createNotification } = require('./notificationController');

// @desc    Create Stripe Checkout Session
// @route   POST /api/payments/create-checkout-session
exports.createCheckoutSession = async (req, res) => {
      try {
            if (!stripe) {
                  return res.status(500).json({ success: false, message: 'Stripe is not configured on the server' });
            }

            const { taskId } = req.body;

            const task = await Task.findById(taskId).populate('user', 'name email');

            if (!task) {
                  return res.status(404).json({ success: false, message: 'Task not found' });
            }

            if (task.user._id.toString() !== req.user.id) {
                  return res.status(403).json({ success: false, message: 'Only task owner can pay' });
            }

            if (task.status !== 'completed') {
                  return res.status(400).json({ success: false, message: 'Task must be completed before payment' });
            }

            // Create session
            const session = await stripe.checkout.sessions.create({
                  payment_method_types: ['card'],
                  line_items: [
                        {
                              price_data: {
                                    currency: 'inr',
                                    product_data: {
                                          name: task.title,
                                          description: `Payment for task: ${task.title}`,
                                    },
                                    unit_amount: task.budget * 100, // Amount in paise
                              },
                              quantity: 1,
                        },
                  ],
                  mode: 'payment',
                  success_url: `${process.env.FRONTEND_URL}/dashboard/my-tasks?payment=success&taskId=${taskId}`,
                  cancel_url: `${process.env.FRONTEND_URL}/dashboard/my-tasks?payment=cancel`,
                  metadata: {
                        taskId: taskId.toString(),
                        payerId: req.user.id,
                        receiverId: task.assignedHelper ? task.assignedHelper.toString() : ''
                  }
            });

            res.status(200).json({ success: true, url: session.url });
      } catch (error) {
            console.error('Stripe Session Error:', error);
            res.status(500).json({ success: false, message: 'Payment initialization failed', error: error.message });
      }
};

// @desc    Create Stripe Payment Intent
// @route   POST /api/payments/create-payment-intent
exports.createPaymentIntent = async (req, res) => {
      try {
            if (!stripe) {
                  return res.status(500).json({ success: false, message: 'Stripe is not configured on the server' });
            }

            const { amount } = req.body;

            const paymentIntent = await stripe.paymentIntents.create({
                  amount: amount, // already expected in smallest currency unit (paise)
                  currency: "inr",
                  automatic_payment_methods: {
                        enabled: true,
                  },
            });

            res.status(200).json({
                  success: true,
                  clientSecret: paymentIntent.client_secret
            });
      } catch (error) {
            console.error("Stripe Intent Error:", error);
            res.status(500).json({ success: false, message: "Payment processing failed", error: error.message });
      }
};

// @desc    Handle Stripe Webhook (or simple success callback for now as it's an assignment)
// @route   POST /api/payments/verify
exports.verifyPayment = async (req, res) => {
      try {
            const { taskId } = req.body;

            const task = await Task.findById(taskId).populate('user', 'name email').populate('assignedHelper', 'name email');

            if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

            // Create Payment Record
            const payment = await Payment.create({
                  task: taskId,
                  payer: task.user._id,
                  receiver: task.assignedHelper?._id,
                  amount: task.budget,
                  status: 'completed'
            });

            // Send email
            try {
                  if (task.assignedHelper) {
                        await sendPaymentSuccessEmail(task.assignedHelper.email, task.assignedHelper.name, task.budget, task.title);
                  }
                  await sendPaymentSuccessEmail(task.user.email, task.user.name, task.budget, task.title);
            } catch (e) { console.error(e); }

            // Notify helper
            if (task.assignedHelper) {
                  try {
                        await createNotification({
                              recipient: task.assignedHelper._id,
                              type: 'payment_received',
                              task: taskId,
                              actor: task.user._id,
                              message: `You received a payment of ₹${task.budget} for "${task.title}"`,
                              io: req.app.get('io')
                        });
                  } catch (e) { console.error(e); }
            }

            res.status(200).json({ success: true, message: 'Payment verified and status updated' });
      } catch (error) {
            res.status(500).json({ success: false, error: error.message });
      }
};
