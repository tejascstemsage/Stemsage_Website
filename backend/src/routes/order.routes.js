const express = require('express');
const rateLimit = require('express-rate-limit');
const { protect, requireAdmin } = require('../middleware/auth.middleware');
const {
  createOrder,
  getOrders,
  getOrderById,
  updateOrder,
  addOrderNote,
  deleteOrder
} = require('../controllers/order.controller');
const payment = require('../controllers/payment.controller');
const { uploadSingleImage } = require('../middleware/upload.middleware');

const router = express.Router();
const adminRouter = express.Router();

// Rate limiter for public order creation (10 per hour per IP)
const orderLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // limit each IP to 10 requests per windowMs
  message: {
    success: false,
    message: 'Too many order attempts, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

/**
 * @route   POST /api/orders
 * @desc    Create a new order
 * @access  Public (rate limited)
 */
router.post('/', orderLimiter, createOrder);

/* The customer's payment page. The token from the order email opens it. */
const limit = (max, minutes) => rateLimit({
  windowMs: minutes * 60 * 1000,
  max,
  message: { success: false, message: 'Too many tries. Please wait a while, or call us.' },
  standardHeaders: true,
  legacyHeaders: false
});
router.get('/payment/ready', payment.isReady);
router.get('/mine', protect, payment.mine);
router.post('/find', limit(10, 15), payment.find);
router.post('/payment', limit(100, 15), payment.view);
router.post('/payment/proof', limit(15, 60), uploadSingleImage, payment.addProof);

/* ==================== ADMIN ROUTES ==================== */

/**
 * @route   GET /api/admin/orders
 * @desc    Get all orders (newest first)
 * @access  Admin
 */
adminRouter.get('/', protect, requireAdmin, getOrders);

/**
 * @route   GET /api/admin/orders/:id
 * @desc    Get order by ID
 * @access  Admin
 */
adminRouter.get('/:id', protect, requireAdmin, getOrderById);

/**
 * @route   PUT /api/admin/orders/:id
 * @desc    Update order status and/or payment status
 * @access  Admin
 */
adminRouter.put('/:id', protect, requireAdmin, updateOrder);

/**
 * @route   POST /api/admin/orders/:id/notes
 * @desc    Add a private note
 * @access  Admin
 */
adminRouter.post('/:id/notes', protect, requireAdmin, addOrderNote);

/* Payment: look at a screenshot, and decide. */
adminRouter.get('/:id/proofs/:proofId', protect, requireAdmin, payment.getProof);
adminRouter.post('/:id/payment', protect, requireAdmin, payment.decide);

const settingsRouter = express.Router();
settingsRouter.get('/', protect, requireAdmin, payment.getSettings);
settingsRouter.put('/', protect, requireAdmin, limit(20, 15), payment.saveSettings);

/**
 * @route   DELETE /api/admin/orders/:id
 * @desc    Delete order
 * @access  Admin
 */
adminRouter.delete('/:id', protect, requireAdmin, deleteOrder);

module.exports = {
  publicRouter: router,
  adminRouter,
  settingsRouter
};