const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  key: String, // set on items copied from the website by src/seed
  title: { type: String, required: true },
  isShort: { type: Boolean, default: false },
  showPrice: { type: Boolean, default: false },
  category: String,
  level: String,
  duration: String,
  mode: String,
  price: Number,
  description: String,
  tags: [String],
  detail: {
    overview: String,
    outcome: String,
    syllabus: [String]
  },
  isActive: { type: Boolean, default: true },
  order: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Course', courseSchema);
