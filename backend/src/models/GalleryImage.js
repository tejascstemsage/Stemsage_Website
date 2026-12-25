const mongoose = require('mongoose');

const galleryImageSchema = new mongoose.Schema({
  key: String, // set on items copied from the website by src/seed
  title: String,
  event: String,
  place: String,
  date: String,
  note: String,
  image: { type: String, required: true },
  imagePublicId: String,
  isActive: { type: Boolean, default: true },
  order: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('GalleryImage', galleryImageSchema);
