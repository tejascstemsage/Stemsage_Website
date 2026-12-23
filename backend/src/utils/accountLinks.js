const crypto = require('crypto');
const mail = require('../services/accountEmail.service');

/* One-time links sent by email. Only a hash is stored, and a new link replaces the old one. */
const HOUR = 60 * 60 * 1000;
const hashToken = (t) => crypto.createHash('sha256').update(t).digest('hex');
const newToken = () => {
  const token = crypto.randomBytes(32).toString('hex');
  return { token, hash: hashToken(token) };
};
const verifyFields = (hash) => ({ verifyTokenHash: hash, verifyTokenExpires: new Date(Date.now() + 24 * HOUR) });

const sendVerificationLink = async (user) => {
  const { token, hash } = newToken();
  user.set(verifyFields(hash));
  await user.save();
  await mail.sendVerification(user.email, token);
};

const sendResetLink = async (user) => {
  const { token, hash } = newToken();
  user.set({ resetTokenHash: hash, resetTokenExpires: new Date(Date.now() + HOUR) });
  await user.save();
  await mail.sendPasswordReset(user.email, token);
};

module.exports = { hashToken, newToken, verifyFields, sendVerificationLink, sendResetLink };
