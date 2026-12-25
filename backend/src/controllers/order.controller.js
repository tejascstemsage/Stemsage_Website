const Order = require('../models/Order');
const PaymentProof = require('../models/PaymentProof');
const Product = require('../models/Product');
const { paymentMethods } = require('./payment.controller');
const { sendOrderNotice, sendOrderReceived, sendOrderUpdate } = require('../services/orderEmail.service');
const crypto = require('crypto');
const mongoose = require('mongoose');

const generateOrderNumber = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const randomChars = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `SS-${year}${month}${day}-${randomChars}`;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INDIAN_PHONE_REGEX = /^[6789]\d{9}$/;
const PINCODE_REGEX = /^\d{6}$/;

/**
 * Create a new order
 * @route POST /api/orders
 * @desc Create order for a single product
 * @access Public (rate limited)
 */
exports.createOrder = async (req, res) => {
  try {
    const { productId, quantity, customer, shippingAddress, notes } = req.body;

    // Validate productId
    if (typeof productId !== 'string' || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product.'
      });
    }

    // Validate quantity
    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be an integer between 1 and 20.'
      });
    }

    const parsedQuantity = quantity;

    // Validate customer
    if (typeof customer !== 'object' || customer === null || Array.isArray(customer)) {
      return res.status(400).json({
        success: false,
        message: 'Customer information is required.'
      });
    }

    const { name, email, phone } = customer;

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Customer name is required.'
      });
    }

    const trimmedName = name.trim();
    if (trimmedName.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Customer name cannot exceed 100 characters.'
      });
    }

    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Customer email is required.'
      });
    }

    const trimmedEmail = email.trim();
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    if (typeof phone !== 'string' || !phone.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Customer phone number is required.'
      });
    }

    const trimmedPhone = phone.trim().replace(/[^0-9+]/g, '');
    const phoneDigits = trimmedPhone.replace(/^\+91/, '');

    if (!INDIAN_PHONE_REGEX.test(phoneDigits)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid 10-digit Indian phone number.'
      });
    }

    // Validate shipping address
    if (typeof shippingAddress !== 'object' || shippingAddress === null || Array.isArray(shippingAddress)) {
      return res.status(400).json({
        success: false,
        message: 'Shipping address is required.'
      });
    }

    const { line1, line2, city, state, pincode, country } = shippingAddress;

    if (typeof line1 !== 'string' || !line1.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Address line 1 is required.'
      });
    }

    const trimmedLine1 = line1.trim();
    if (trimmedLine1.length > 200) {
      return res.status(400).json({
        success: false,
        message: 'Address line 1 cannot exceed 200 characters.'
      });
    }

    const trimmedLine2 = line2 && typeof line2 === 'string' ? line2.trim() : '';
    if (trimmedLine2.length > 200) {
      return res.status(400).json({
        success: false,
        message: 'Address line 2 cannot exceed 200 characters.'
      });
    }

    if (typeof city !== 'string' || !city.trim()) {
      return res.status(400).json({
        success: false,
        message: 'City is required.'
      });
    }

    const trimmedCity = city.trim();
    if (trimmedCity.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'City cannot exceed 100 characters.'
      });
    }

    if (typeof state !== 'string' || !state.trim()) {
      return res.status(400).json({
        success: false,
        message: 'State is required.'
      });
    }

    const trimmedState = state.trim();
    if (trimmedState.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'State cannot exceed 100 characters.'
      });
    }

    if (typeof pincode !== 'string' || !PINCODE_REGEX.test(pincode.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid 6-digit pincode.'
      });
    }

    const trimmedPincode = pincode.trim();
    const trimmedCountry = country && typeof country === 'string' ? country.trim().slice(0, 100) : 'India';

    if (notes && typeof notes === 'string') {
      const trimmedNotes = notes.trim();
      if (trimmedNotes.length > 500) {
        return res.status(400).json({
          success: false,
          message: 'Notes cannot exceed 500 characters.'
        });
      }
    }

    // Fetch product from database
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(400).json({
        success: false,
        message: 'Product not found.'
      });
    }

    if (!product.isActive) {
      return res.status(400).json({
        success: false,
        message: 'This product is currently inactive.'
      });
    }

    if (!(product.price > 0)) {
      return res.status(400).json({
        success: false,
        message: 'This product has no fixed price. Please send us an enquiry.'
      });
    }

    // Calculate price on the server
    const unitPrice = product.price;
    const totalAmount = unitPrice * parsedQuantity;

    // Create order
    const orderNumber = generateOrderNumber();

    const payToken = crypto.randomBytes(24).toString('hex');
    const canPay = Boolean(await paymentMethods());
    const order = await Order.create({
      orderNumber,
      payToken,
      product: product._id,
      productTitle: product.title,
      unitPrice,
      quantity: parsedQuantity,
      totalAmount,
      customer: {
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone
      },
      shippingAddress: {
        line1: trimmedLine1,
        line2: trimmedLine2,
        city: trimmedCity,
        state: trimmedState,
        pincode: trimmedPincode,
        country: trimmedCountry
      },
      notes: typeof notes === 'string' ? notes.trim() : ''
    });

    // The order is saved and shows in the admin panel, so a mail problem must not cancel it
    const mails = await Promise.allSettled([sendOrderNotice(order), sendOrderReceived(order, canPay)]);
    mails.forEach((m) => m.status === 'rejected' && console.error('Error sending order email:', m.reason.message));

    return res.status(201).json({
      success: true,
      message: 'Order created successfully.',
      data: {
        orderNumber: order.orderNumber,
        payToken: canPay ? payToken : undefined
      }
    });
  } catch (error) {
    console.error('Error creating order:', error);

    const response = {
      success: false,
      message: 'Server error creating order.'
    };

    if (process.env.NODE_ENV !== 'production') {
      response.error = error.message;
    }

    return res.status(500).json(response);
  }
};

/**
 * Get all orders (admin only)
 * @route GET /api/admin/orders
 * @desc Get all orders (newest first)
 * @access Admin
 */
exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate('product', 'title price isActive');

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    console.error('Error fetching orders:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error fetching orders.'
    });
  }
};

/**
 * Get single order by ID (admin only)
 * @route GET /api/admin/orders/:id
 * @desc Get order by ID
 * @access Admin
 */
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('product', 'title price isActive');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    return res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID format.'
      });
    }

    console.error('Error fetching order:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Server error fetching order.'
    });
  }
};

const STATUS_WORDS = { new: 'New', confirmed: 'Confirmed', paid: 'Paid', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled' };
const PAYMENT_WORDS = { pending: 'Not paid', review: 'To check', paid: 'Paid', failed: 'Failed' };
const words = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : undefined);

/**
 * Update an order, and email the customer when asked (admin only)
 * @route PUT /api/admin/orders/:id
 * @desc status, paymentStatus, courier, trackingNumber; notify (true) and message for the email
 * @access Admin
 */
exports.updateOrder = async (req, res) => {
  try {
    const { status, paymentStatus, notify } = req.body;
    if (status !== undefined && !Object.hasOwn(STATUS_WORDS, status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }
    if (paymentStatus !== undefined && !Object.hasOwn(PAYMENT_WORDS, paymentStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid payment status value.' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    const courier = words(req.body.courier, 100);
    const trackingNumber = words(req.body.trackingNumber, 100);
    const message = notify === true ? words(req.body.message, 2000) : '';
    const changes = [
      status && status !== order.status && `Status: ${STATUS_WORDS[status]}`,
      paymentStatus && paymentStatus !== order.paymentStatus && `Payment: ${PAYMENT_WORDS[paymentStatus]}`,
      courier !== undefined && courier !== (order.courier || '') && `Courier: ${courier || 'removed'}`,
      trackingNumber !== undefined && trackingNumber !== (order.trackingNumber || '') && `Tracking number: ${trackingNumber || 'removed'}`,
      message && `Message: ${message}`
    ].filter(Boolean);
    if (!changes.length && notify !== true) {
      return res.status(400).json({ success: false, message: 'Nothing was changed.' });
    }

    // only what was sent: an undefined value would clear the field
    order.set(Object.fromEntries(Object.entries({ status, paymentStatus, courier, trackingNumber }).filter(([, v]) => v !== undefined)));
    order.history.push({ type: 'update', text: changes.join('\n') || 'Sent the order details again', by: req.user.name, ...(notify === true && { emailed: false }) });
    await order.save();

    let mailFailed = false;
    if (notify === true) {
      try {
        await sendOrderUpdate(order, message);
        order.history.at(-1).emailed = true;
        await order.save();
      } catch (error) {
        console.error('Error sending order update:', error.message);
        mailFailed = !order.history.at(-1).emailed;
      }
    }

    return res.status(200).json({
      success: true,
      mailFailed,
      message: mailFailed ? 'The order is saved, but the email could not be sent.' : notify === true ? `Saved, and emailed to ${order.customer.email}` : 'Order saved',
      data: order
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid order ID format.' });
    }
    console.error('Error updating order:', error.message);
    return res.status(500).json({ success: false, message: 'Server error updating order.' });
  }
};

/**
 * Add a private note (admin only). It is never emailed.
 * @route POST /api/admin/orders/:id/notes
 */
exports.addOrderNote = async (req, res) => {
  const text = words(req.body.text, 2500);
  if (!text) return res.status(400).json({ success: false, message: 'Please write your note.' });
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, { $push: { history: { type: 'note', text, by: req.user.name } } }, { new: true, runValidators: true });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    return res.status(200).json({ success: true, message: 'Note saved', data: order });
  } catch (error) {
    console.error('Error saving order note:', error.message);
    return res.status(400).json({ success: false, message: 'The note could not be saved.' });
  }
};

/**
 * Delete order (admin only)
 * @route DELETE /api/admin/orders/:id
 * @desc Delete order
 * @access Admin
 */
exports.deleteOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }
    await PaymentProof.deleteMany({ order: order._id });

    return res.status(200).json({
      success: true,
      message: 'Order deleted successfully.'
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID format.'
      });
    }

    console.error('Error deleting order:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Server error deleting order.'
    });
  }
};
