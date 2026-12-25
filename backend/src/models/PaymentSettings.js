const mongoose = require('mongoose');

/* Where customers pay. There is only one of these; it is edited in the admin panel. */
const paymentSettingsSchema = new mongoose.Schema({
  _id: { type: String, default: 'main' },
  upiId: String,
  upiName: String,
  qrImage: String, // our own QR picture, used in place of the one the website draws
  accountName: String,
  accountNumber: String,
  ifsc: String,
  bankName: String,
  changedBy: String
}, { timestamps: true });

module.exports = mongoose.model('PaymentSettings', paymentSettingsSchema);
