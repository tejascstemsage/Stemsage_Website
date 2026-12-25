const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  key: String, // set on items copied from the website by src/seed
  title: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String, required: true },
  imagePublicId: String,
  icon: String,
  summary: String,
  includes: [String],
  menuText: String,
  buttonText: String,
  link: String,
  isActive: { type: Boolean, default: true },
  order: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);
