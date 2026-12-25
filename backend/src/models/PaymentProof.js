const mongoose = require('mongoose');

/* A payment screenshot. It is private, so it stays in the database and only admins can
   open it; it never gets a public web address. */
const paymentProofSchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
  type: { type: String, enum: ['image/jpeg', 'image/png', 'image/webp'], required: true },
  data: { type: Buffer, required: true }
}, { timestamps: true });

module.exports = mongoose.model('PaymentProof', paymentProofSchema);
