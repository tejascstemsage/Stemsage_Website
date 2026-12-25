const mongoose = require('mongoose');

const testimonialSchema = new mongoose.Schema({
  key: String, // set on items copied from the website by src/seed
  name: { type: String, required: true },
  role: String,
  type: { type: String, enum: ['text', 'video', 'photo'], default: 'text' },
  shape: { type: String, enum: ['normal', 'wide', 'tall'], default: 'normal' },
  quote: String,
  videoSrc: String,
  videoSrcPublicId: String,
  avatar: String,
  avatarPublicId: String,
  isActive: { type: Boolean, default: true },
  order: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Testimonial', testimonialSchema);
