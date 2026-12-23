const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const { protect, requireAdmin } = require('../middleware/auth.middleware');
const { sendVerificationLink, sendResetLink } = require('../utils/accountLinks');

/* Website users, for the admin panel. Mounted at /api/admin/users.
   Admin accounts are never listed or changed here, so an admin cannot be locked out. */
const router = express.Router();
router.use(protect, requireAdmin);

const view = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  phone: u.phone || '',
  usesGoogle: Boolean(u.googleId) || u.authProvider === 'google',
  hasPassword: Boolean(u.password),
  isEmailVerified: u.isEmailVerified,
  isActive: u.isActive,
  createdAt: u.createdAt,
  lastLogin: u.lastLogin
});
const fail = (res, status, message) => res.status(status).json({ success: false, message });

const loadUser = async (req, res, next) => {
  try {
    const user = mongoose.isValidObjectId(req.params.id)
      ? await User.findOne({ _id: req.params.id, role: 'user' })
      : null;
    if (!user) return fail(res, 404, 'User not found.');
    req.target = user;
    return next();
  } catch (error) {
    console.error('Admin user load error:', error.message);
    return fail(res, 500, 'Something went wrong. Please try again.');
  }
};

/** @route GET /api/admin/users */
router.get('/', async (_req, res) => {
  try {
    const users = await User.find({ role: 'user' }).sort({ createdAt: -1 }).lean();
    return res.status(200).json({ success: true, count: users.length, data: users.map(view) });
  } catch (error) {
    console.error('Admin users error:', error.message);
    return fail(res, 500, 'Could not load the users.');
  }
});

/** @route PATCH /api/admin/users/:id/status  Block or unblock. A blocked user is logged out everywhere. */
router.patch('/:id/status', loadUser, async (req, res) => {
  try {
    if (typeof req.body?.isActive !== 'boolean') return fail(res, 400, 'Choose block or unblock.');
    req.target.isActive = req.body.isActive;
    await req.target.save();
    return res.status(200).json({ success: true, data: view(req.target) });
  } catch (error) {
    console.error('Admin user status error:', error.message);
    return fail(res, 500, 'Could not update this user.');
  }
});

/* The link goes only to the user's own inbox. It is never shown to the admin. */
const sendLink = (send, problem) => async (req, res) => {
  const reason = req.target.isActive ? problem(req.target) : 'This user is blocked. Unblock them first.';
  if (reason) return fail(res, 400, reason);
  try {
    await send(req.target);
    return res.status(200).json({ success: true, message: `Link sent to ${req.target.email}.` });
  } catch (error) {
    console.error('Admin send link error:', error.message);
    return fail(res, 502, 'The email could not be sent. Please try again later.');
  }
};

/** @route POST /api/admin/users/:id/send-reset */
router.post('/:id/send-reset', loadUser, sendLink(sendResetLink, () => null));

/** @route POST /api/admin/users/:id/send-confirmation */
router.post('/:id/send-confirmation', loadUser, sendLink(sendVerificationLink, (u) =>
  u.isEmailVerified ? 'This email is already confirmed.' : null));

module.exports = router;
