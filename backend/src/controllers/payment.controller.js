const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const PaymentProof = require('../models/PaymentProof');
const PaymentSettings = require('../models/PaymentSettings');
const User = require('../models/User');
const mails = require('../services/orderEmail.service');

const MAX_PROOFS = 5;
const fail = (res, status, message) => res.status(status).json({ success: false, message });
const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const quietly = (promise, what) => promise.catch((error) => console.error(`${what}:`, error.message));

/* ---------- Where customers pay ---------- */

/* { upi, bank } with only the parts that are complete, or null when nothing is set up. */
const paymentMethods = async () => {
  const s = await PaymentSettings.findById('main').lean();
  if (!s) return null;
  const upi = s.upiId || s.qrImage ? { id: s.upiId || '', name: s.upiName || '', qrImage: s.qrImage || '' } : null;
  const bank = s.accountNumber ? { accountName: s.accountName, accountNumber: s.accountNumber, ifsc: s.ifsc, bankName: s.bankName } : null;
  return upi || bank ? { upi, bank } : null;
};
exports.paymentMethods = paymentMethods;

exports.isReady = async (req, res) => {
  try {
    return res.json({ success: true, data: { ready: Boolean(await paymentMethods()) } });
  } catch {
    return res.json({ success: true, data: { ready: false } });
  }
};

exports.getSettings = async (req, res) => {
  try {
    return res.json({ success: true, data: await PaymentSettings.findById('main').lean() });
  } catch (error) {
    console.error('Payment settings:', error.message);
    return fail(res, 500, 'The payment details could not be loaded.');
  }
};

exports.saveSettings = async (req, res) => {
  try {
    const b = req.body;
    const next = {
      upiId: text(b.upiId, 300), upiName: text(b.upiName, 100), qrImage: text(b.qrImage, 500),
      accountName: text(b.accountName, 100), accountNumber: text(b.accountNumber, 30).replace(/\s/g, ''),
      ifsc: text(b.ifsc, 20).toUpperCase(), bankName: text(b.bankName, 100)
    };
    if (next.upiId && !/^[\w.-]{2,256}@[a-zA-Z][a-zA-Z0-9]{1,63}$/.test(next.upiId)) return fail(res, 400, 'This UPI ID does not look right. It should be like name@bank.');
    if (next.upiId && !next.upiName) return fail(res, 400, 'Please write the name on the UPI account.');
    if (next.qrImage && !next.qrImage.startsWith('https://res.cloudinary.com/')) return fail(res, 400, 'Please upload the QR picture again.');
    if (next.accountNumber || next.ifsc || next.accountName || next.bankName) {
      if (!next.accountName || !next.bankName) return fail(res, 400, 'Please write the account name and the bank name.');
      if (!/^\d{9,18}$/.test(next.accountNumber)) return fail(res, 400, 'The account number should have 9 to 18 digits.');
      if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(next.ifsc)) return fail(res, 400, 'This IFSC does not look right. It has 11 characters, and the fifth is a zero.');
    }

    // an open computer is not enough to change where the money goes
    const me = await User.findById(req.user._id).select('+password');
    if (typeof b.password !== 'string' || !me?.password || !(await bcrypt.compare(b.password, me.password))) {
      return fail(res, 403, 'Your password is not correct. Nothing was changed.');
    }

    const old = await PaymentSettings.findById('main').lean();
    const saved = await PaymentSettings.findByIdAndUpdate('main', { ...next, changedBy: req.user.name }, { new: true, upsert: true, setDefaultsOnInsert: true });
    if (Object.keys(next).some((k) => (old?.[k] || '') !== next[k])) {
      quietly(mails.sendSettingsChanged(saved, req.user), 'Payment details email');
    }
    return res.json({ success: true, message: 'Payment details saved', data: saved });
  } catch (error) {
    console.error('Payment settings:', error.message);
    return fail(res, 500, 'The payment details could not be saved.');
  }
};

/* ---------- The customer's payment page ---------- */

const byToken = (token) => (typeof token === 'string' && /^[a-f0-9]{48}$/.test(token) ? { payToken: token } : null);

// no address, email or phone: this link may be forwarded
const forCustomer = async (o) => {
  const canPay = o.status !== 'cancelled' && o.paymentStatus !== 'paid';
  return {
    orderNumber: o.orderNumber, product: o.productTitle, quantity: o.quantity, total: o.totalAmount,
    status: o.status, paymentStatus: o.paymentStatus, courier: o.courier, trackingNumber: o.trackingNumber,
    reason: o.paymentStatus === 'failed' ? o.paymentReason : undefined,
    canSend: canPay && o.proofs.length < MAX_PROOFS,
    methods: canPay ? await paymentMethods() : null
  };
};

exports.view = async (req, res) => {
  try {
    const filter = byToken(req.body.token);
    const order = filter && await Order.findOne(filter);
    if (!order) return fail(res, 404, 'This link does not work.');
    return res.json({ success: true, data: await forCustomer(order) });
  } catch (error) {
    console.error('Payment page:', error.message);
    return fail(res, 500, 'Your order could not be opened. Please try again.');
  }
};

/* ---------- Finding an order again ---------- */

// orders from before the payment page have no token yet
const tokenOf = async (order) => {
  if (!order.payToken) {
    order.payToken = crypto.randomBytes(24).toString('hex');
    await order.save();
  }
  return order.payToken;
};

/* Orders placed with the email of the account, whether or not the person was logged in.
   The email must be confirmed, or someone could sign up with another person's address. */
exports.mine = async (req, res) => {
  try {
    if (!req.user.isEmailVerified && req.user.authProvider !== 'google') return fail(res, 403, 'Please confirm your email address first.');
    const [orders, methods] = await Promise.all([
      Order.find({ 'customer.email': req.user.email.toLowerCase() }).select('+payToken').sort({ createdAt: -1 }).limit(100),
      paymentMethods()
    ]);
    const data = [];
    for (const o of orders) {
      data.push({
        token: await tokenOf(o), orderNumber: o.orderNumber, product: o.productTitle, quantity: o.quantity, total: o.totalAmount,
        status: o.status, paymentStatus: o.paymentStatus, createdAt: o.createdAt,
        payNow: Boolean(methods) && o.status !== 'cancelled' && ['pending', 'failed'].includes(o.paymentStatus)
      });
    }
    return res.json({ success: true, data });
  } catch (error) {
    console.error('My orders:', error.message);
    return fail(res, 500, 'Your orders could not be loaded. Please try again.');
  }
};

/* Without an account: the order number and the email together. One answer for every miss,
   so nobody can learn which order numbers or emails exist. */
exports.find = async (req, res) => {
  try {
    const orderNumber = text(req.body.orderNumber, 40).toUpperCase().replace(/\s/g, '');
    const email = text(req.body.email, 254).toLowerCase();
    const order = orderNumber && email && await Order.findOne({ orderNumber, 'customer.email': email }).select('+payToken');
    if (!order) return fail(res, 404, 'We could not find this order. Please check the order number and the email address.');
    return res.json({ success: true, data: { token: await tokenOf(order) } });
  } catch (error) {
    console.error('Find order:', error.message);
    return fail(res, 500, 'Your order could not be opened. Please try again.');
  }
};

// what the file really is, whatever its name says
const kindOf = (b) => {
  if (b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'image/jpeg';
  if (b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return 'image/png';
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'image/webp';
  return null;
};

exports.addProof = async (req, res) => {
  let proof;
  try {
    const filter = byToken(req.body?.token);
    if (!filter) return fail(res, 404, 'This link does not work.');
    const type = req.file && kindOf(req.file.buffer);
    if (!type) return fail(res, 400, 'Please choose a screenshot (JPG, PNG or WebP).');
    const current = await Order.findOne(filter);
    if (!current) return fail(res, 404, 'This link does not work.');

    const entry = { _id: new mongoose.Types.ObjectId(), reference: text(req.body.reference, 60), at: new Date() };
    proof = await PaymentProof.create({ _id: entry._id, order: current._id, type, data: req.file.buffer });
    // checked again while saving, in case an admin decided at the same moment
    const order = await Order.findOneAndUpdate(
      { ...filter, status: { $ne: 'cancelled' }, paymentStatus: { $ne: 'paid' }, [`proofs.${MAX_PROOFS - 1}`]: { $exists: false } },
      { $push: { proofs: entry }, $set: { paymentStatus: 'review' } },
      { new: true }
    );
    if (!order) {
      await proof.deleteOne();
      return fail(res, 409, 'This order does not need another screenshot. Please call us if something is wrong.');
    }
    await Promise.all([
      quietly(mails.sendPaymentToCheck(order, entry.reference), 'Payment notice email'),
      quietly(mails.sendPaymentReceivedForCheck(order), 'Payment email to customer')
    ]);
    return res.status(201).json({ success: true, data: await forCustomer(order) });
  } catch (error) {
    if (proof) quietly(proof.deleteOne(), 'Payment proof clean-up');
    console.error('Payment screenshot:', error.message);
    return fail(res, 500, 'Your screenshot could not be sent. Please try again.');
  }
};

/* ---------- Admin ---------- */

exports.getProof = async (req, res) => {
  try {
    const proof = await PaymentProof.findOne({ _id: req.params.proofId, order: req.params.id });
    if (!proof) return fail(res, 404, 'This screenshot no longer exists.');
    res.set({ 'Content-Type': proof.type, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' });
    return res.send(proof.data);
  } catch {
    return fail(res, 404, 'This screenshot no longer exists.');
  }
};

/* The decision after looking in the bank or UPI app. The customer always gets an email. */
exports.decide = async (req, res) => {
  try {
    const { received } = req.body;
    const reason = text(req.body.reason, 500);
    if (typeof received !== 'boolean') return fail(res, 400, 'Please choose if the payment was received.');
    const order = await Order.findById(req.params.id).select('+payToken');
    if (!order) return fail(res, 404, 'Order not found.');
    if (order.status === 'cancelled') return fail(res, 400, 'This order is cancelled. Change its status first.');
    if (order.paymentStatus === 'paid') return fail(res, 400, 'This order is already marked as paid.');

    order.paymentStatus = received ? 'paid' : 'failed';
    order.paymentReason = received ? undefined : reason;
    if (received && order.status === 'new') order.status = 'confirmed';
    order.history.push({ type: 'update', text: received ? 'Payment received\nOrder confirmed' : `Payment not received${reason ? `\n${reason}` : ''}`, by: req.user.name, emailed: false });
    await order.save();

    let mailFailed = false;
    try {
      await (received ? mails.sendOrderUpdate(order) : mails.sendPaymentNotFound(order, reason));
      order.history.at(-1).emailed = true;
      await order.save();
    } catch (error) {
      console.error('Payment decision email:', error.message);
      mailFailed = !order.history.at(-1).emailed;
    }
    const data = order.toObject();
    delete data.payToken;
    return res.json({ success: true, mailFailed, message: mailFailed ? 'Saved, but the email could not be sent. Please tell the customer.' : `Saved, and emailed to ${order.customer.email}`, data });
  } catch (error) {
    if (error.name === 'CastError') return fail(res, 400, 'Invalid order ID format.');
    console.error('Payment decision:', error.message);
    return fail(res, 500, 'The payment could not be saved.');
  }
};
