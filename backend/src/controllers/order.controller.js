const Order = require('../models/Order');
const Product = require('../models/Product');
const { Resend } = require('resend');
const crypto = require('crypto');
const mongoose = require('mongoose');

const resend = new Resend(process.env.RESEND_API_KEY);

const EMAIL_FROM = 'STEMSAGE Store <noreply@stemsage.cc>';
const SUPPORT_EMAIL = 'support@stemsage.cc';

const generateOrderNumber = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const randomChars = crypto.randomBytes(2).toString('hex').toUpperCase();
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
    const trimmedCountry = country && typeof country === 'string' ? country.trim() : 'India';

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

    if (product.price === null || product.price === undefined) {
      return res.status(400).json({
        success: false,
        message: 'This product does not have a valid price.'
      });
    }

    // Calculate price on the server
    const unitPrice = product.price;
    const totalAmount = unitPrice * parsedQuantity;

    // Create order
    const orderNumber = generateOrderNumber();

    const order = await Order.create({
      orderNumber,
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
      notes: notes ? notes.trim() : ''
    });

    // Send emails through Resend. Email failures must not cancel the order.
    const contactEmails = (process.env.CONTACT_EMAILS || SUPPORT_EMAIL)
      .split(',')
      .map((address) => address.trim())
      .filter(Boolean);

    // Admin order notification
    try {
      const { data, error } = await resend.emails.send({
        from: EMAIL_FROM,
        to: contactEmails,
        replyTo: trimmedEmail,
        subject: `New Order: ${order.orderNumber}`,
        text: `
New Order Details:

Order Number: ${order.orderNumber}
Product: ${order.productTitle}
Quantity: ${order.quantity}
Unit Price: ₹${order.unitPrice}
Total Amount: ₹${order.totalAmount}

Customer:
${order.customer.name}
Email: ${order.customer.email}
Phone: ${order.customer.phone}

Shipping Address:
${order.shippingAddress.line1}
${order.shippingAddress.line2 || ''}
${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}
${order.shippingAddress.country}

${order.notes ? `Notes: ${order.notes}` : ''}
        `.trim()
      });

      if (error) {
        throw new Error(error.message || 'Resend admin notification failed.');
      }

      console.log('Admin order notification accepted by Resend:', data?.id);
    } catch (emailError) {
      console.error('Error sending admin order email:', emailError.message);
    }

    // Customer order confirmation
    try {
      const { data, error } = await resend.emails.send({
        from: EMAIL_FROM,
        to: [trimmedEmail],
        replyTo: SUPPORT_EMAIL,
        subject: `Order Confirmation: ${order.orderNumber}`,
        text: `
Dear ${order.customer.name},

Thank you for your order! Here are the details:

Order Number: ${order.orderNumber}
Product: ${order.productTitle}
Quantity: ${order.quantity}
Total Amount: ₹${order.totalAmount}

We'll process your order soon and notify you of updates.

If you have any questions, please contact us.

Best regards,
STEMSAGE Team
        `.trim()
      });

      if (error) {
        throw new Error(error.message || 'Resend customer confirmation failed.');
      }

      console.log('Customer confirmation accepted by Resend:', data?.id);
    } catch (emailError) {
      console.error('Error sending customer confirmation email:', emailError.message);
    }

    return res.status(201).json({
      success: true,
      message: 'Order created successfully.',
      data: {
        orderNumber: order.orderNumber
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

/**
 * Update order status and/or payment status (admin only)
 * @route PUT /api/admin/orders/:id
 * @desc Update order status and payment status
 * @access Admin
 */
exports.updateOrder = async (req, res) => {
  try {
    const { status, paymentStatus } = req.body;

    const validStatuses = ['new', 'confirmed', 'paid', 'shipped', 'delivered', 'cancelled'];
    const validPaymentStatuses = ['pending', 'paid', 'failed'];

    if (status !== undefined && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value.'
      });
    }

    if (paymentStatus !== undefined && !validPaymentStatuses.includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment status value.'
      });
    }

    const updateFields = {};
    if (status !== undefined) updateFields.status = status;
    if (paymentStatus !== undefined) updateFields.paymentStatus = paymentStatus;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      updateFields,
      { new: true, runValidators: true }
    ).populate('product', 'title price');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Order updated successfully.',
      data: order
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID format.'
      });
    }

    console.error('Error updating order:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Server error updating order.'
    });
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
