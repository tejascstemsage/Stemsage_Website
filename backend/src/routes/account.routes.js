const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const User = require('../models/User');
const { generateToken } = require('../utils/jwt');
const mail = require('../services/accountEmail.service');

/* Customer accounts with email and password. Mounted at /api/auth, next to Google login.
   Admins keep using /api/auth/admin/login and are never served from here. */
const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROUNDS = 12;
const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;
const COMMON = ['password', 'password1', 'password123', '12345678', '123456789', '1234567890', 'qwerty123', 'qwertyuiop', 'iloveyou', 'stemsage', 'stemsage123', '11111111', '00000000', 'abcd1234'];
// compared against when there is no account, so both cases take the same time
const DUMMY_HASH = bcrypt.hashSync(crypto.randomBytes(16).toString('hex'), ROUNDS);

const cleanEmail = (v) => {
  const e = typeof v === 'string' ? v.trim().toLowerCase() : '';
  return e.length <= 254 && EMAIL_REGEX.test(e) ? e : null;
};
// the link fields are hidden from normal queries; without loading them they could not be cleared
const LINK_FIELDS = '+verifyTokenHash +verifyTokenExpires +resetTokenHash +resetTokenExpires';
const findUser = (filter) => User.findOne(filter).select(LINK_FIELDS);
const hashToken = (t) => crypto.createHash('sha256').update(t).digest('hex');
const newToken = () => {
  const token = crypto.randomBytes(32).toString('hex');
  return { token, hash: hashToken(token) };
};
const isToken = (t) => typeof t === 'string' && /^[a-f0-9]{64}$/.test(t);
const passwordProblem = (p, email) => {
  if (typeof p !== 'string' || p.length < 8) return 'Use at least 8 characters for your password.';
  if (Buffer.byteLength(p, 'utf8') > 72) return 'This password is too long. Use 72 characters or fewer.';
  if (COMMON.includes(p.toLowerCase()) || (email && p.toLowerCase() === email)) return 'This password is too easy to guess. Please choose another one.';
  return null;
};
const fail = (res, status, message, code) => res.status(status).json({ success: false, message, ...(code && { code }) });

/* Limits. A whole school can share one internet address, so the per-address limit is
   generous and the per-email limit is the strict one. */
const limiter = (max, windowMs, byEmail, extra = {}) => rateLimit({
  windowMs,
  max,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many tries. Please wait a while and try again.' },
  ...(byEmail && {
    keyGenerator: (req) => `email:${cleanEmail(req.body?.email) || 'none'}`,
    skip: (req) => !cleanEmail(req.body?.email)
  }),
  ...extra
});
const failedOnly = { skipSuccessfulRequests: true };
const loginLimits = [limiter(100, 15 * 60 * 1000, false, failedOnly), limiter(10, 15 * 60 * 1000, true, failedOnly)];
// a typo or a weak password sends no email, so it does not count
const sentOnly = { skipFailedRequests: true };
const mailLimits = [limiter(40, HOUR, false, sentOnly), limiter(5, HOUR, true, sentOnly)];
const tokenLimit = limiter(60, HOUR, false);

const CHECK_EMAIL = 'Please check your email for the next step.';

/**
 * @route   POST /api/auth/register
 * The answer is the same whether or not the email is already registered.
 */
router.post('/register', mailLimits, async (req, res) => {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = cleanEmail(req.body?.email);
    const { password } = req.body || {};
    if (name.length < 2 || name.length > 100) return fail(res, 400, 'Please enter your name.');
    if (!email) return fail(res, 400, 'Enter a valid email address.');
    const problem = passwordProblem(password, email);
    if (problem) return fail(res, 400, problem);

    const hash = await bcrypt.hash(password, ROUNDS);
    const user = await findUser({ email });

    if (user && (user.isEmailVerified || user.role === 'admin' || user.authProvider === 'google')) {
      await mail.sendAlreadyRegistered(email);
      return res.status(200).json({ success: true, message: CHECK_EMAIL });
    }

    const { token, hash: tokenHash } = newToken();
    const fields = { name, password: hash, verifyTokenHash: tokenHash, verifyTokenExpires: new Date(Date.now() + DAY) };
    if (user) {
      // signed up before but never confirmed: the latest details and link win
      user.set(fields);
      await user.save();
    } else {
      await User.create({ ...fields, email, role: 'user', authProvider: 'local', isEmailVerified: false });
    }
    await mail.sendVerification(email, token);
    return res.status(200).json({ success: true, message: CHECK_EMAIL });
  } catch (error) {
    // two sign-ups with the same email at the same moment
    if (error?.code === 11000) return res.status(200).json({ success: true, message: CHECK_EMAIL });
    console.error('Register error:', error.message);
    return fail(res, 500, 'We could not create your account right now. Please try again later.');
  }
});

/**
 * @route   POST /api/auth/verify-email
 * Confirms the address but does not log in: the person still has to know the password.
 */
router.post('/verify-email', tokenLimit, async (req, res) => {
  try {
    const { token } = req.body || {};
    const user = isToken(token)
      ? await findUser({ verifyTokenHash: hashToken(token), verifyTokenExpires: { $gt: new Date() } })
      : null;
    if (!user) return fail(res, 400, 'This link has expired or was already used.', 'BAD_LINK');
    user.set({ isEmailVerified: true, verifyTokenHash: undefined, verifyTokenExpires: undefined });
    await user.save();
    return res.status(200).json({ success: true, message: 'Your email is confirmed. You can log in now.' });
  } catch (error) {
    console.error('Verify email error:', error.message);
    return fail(res, 500, 'Something went wrong. Please try again later.');
  }
});

/** @route POST /api/auth/resend-verification */
router.post('/resend-verification', mailLimits, async (req, res) => {
  try {
    const email = cleanEmail(req.body?.email);
    if (!email) return fail(res, 400, 'Enter a valid email address.');
    const user = await findUser({ email });
    if (user && !user.isEmailVerified && user.isActive && user.role !== 'admin' && user.authProvider === 'local') {
      const { token, hash } = newToken();
      user.set({ verifyTokenHash: hash, verifyTokenExpires: new Date(Date.now() + DAY) });
      await user.save();
      await mail.sendVerification(email, token);
    }
    return res.status(200).json({ success: true, message: CHECK_EMAIL });
  } catch (error) {
    console.error('Resend verification error:', error.message);
    return fail(res, 500, 'We could not send the email right now. Please try again later.');
  }
});

/** @route POST /api/auth/login */
router.post('/login', loginLimits, async (req, res) => {
  try {
    const email = cleanEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!email || !password) return fail(res, 400, 'Enter your email and password.');

    const user = await findUser({ email });
    const usable = user && user.password && user.role !== 'admin';
    const matches = await bcrypt.compare(password, usable ? user.password : DUMMY_HASH);
    if (!usable || !matches) return fail(res, 401, 'The email or password is not right.');
    if (!user.isActive) return fail(res, 403, 'This account is inactive.');
    if (!user.isEmailVerified) return fail(res, 403, 'Please confirm your email first. We sent you a link when you signed up.', 'EMAIL_NOT_VERIFIED');

    user.lastLogin = new Date();
    await user.save();
    return res.status(200).json({
      success: true,
      message: 'Logged in.',
      data: {
        token: generateToken({ userId: user._id, role: user.role }),
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          gender: user.gender,
          phone: user.phone,
          profilePicture: user.profilePicture,
          role: user.role,
          authProvider: user.authProvider,
          isEmailVerified: user.isEmailVerified
        }
      }
    });
  } catch (error) {
    console.error('Login error:', error.message);
    return fail(res, 500, 'We could not log you in right now. Please try again later.');
  }
});

/**
 * @route   POST /api/auth/forgot-password
 * The answer is the same whether or not the account exists.
 */
router.post('/forgot-password', mailLimits, async (req, res) => {
  const email = cleanEmail(req.body?.email);
  if (!email) return fail(res, 400, 'Enter a valid email address.');
  res.status(200).json({ success: true, message: CHECK_EMAIL });
  // done after the reply, so the time it takes does not reveal whether the account exists
  try {
    const user = await findUser({ email });
    if (!user || !user.isActive || user.role === 'admin') return;
    const { token, hash } = newToken();
    user.set({ resetTokenHash: hash, resetTokenExpires: new Date(Date.now() + HOUR) });
    await user.save();
    await mail.sendPasswordReset(email, token);
  } catch (error) {
    console.error('Forgot password error:', error.message);
  }
});

/** @route POST /api/auth/reset-password */
router.post('/reset-password', tokenLimit, async (req, res) => {
  try {
    const { token, password } = req.body || {};
    const user = isToken(token)
      ? await findUser({ resetTokenHash: hashToken(token), resetTokenExpires: { $gt: new Date() } })
      : null;
    if (!user || user.role === 'admin' || !user.isActive) return fail(res, 400, 'This link has expired or was already used.', 'BAD_LINK');
    const problem = passwordProblem(password, user.email);
    if (problem) return fail(res, 400, problem);
    user.set({
      password: await bcrypt.hash(password, ROUNDS),
      passwordChangedAt: new Date(), // logs out every device, see protect()
      isEmailVerified: true, // the link reached this inbox
      resetTokenHash: undefined,
      resetTokenExpires: undefined,
      verifyTokenHash: undefined,
      verifyTokenExpires: undefined
    });
    await user.save();
    return res.status(200).json({ success: true, message: 'Your new password is saved. You can log in now.' });
  } catch (error) {
    console.error('Reset password error:', error.message);
    return fail(res, 500, 'We could not save your password right now. Please try again later.');
  }
});

module.exports = router;
