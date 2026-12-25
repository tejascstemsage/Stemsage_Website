const mongoose = require('mongoose');

const contactMessageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true
    },
    phone: {
      type: String,
      trim: true,
      default: ''
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
      maxlength: [200, 'Subject cannot exceed 200 characters']
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true,
      minlength: [20, 'Message must be at least 20 characters'],
      maxlength: [5000, 'Message cannot exceed 5000 characters']
    },
    // what the website form knows, so the admin can show it neatly
    kind: { type: String, enum: ['contact', 'demo'], default: undefined },
    school: { type: String, trim: true, maxlength: 150 },
    interests: [{ type: String, trim: true, maxlength: 100 }],
    about: { type: String, trim: true, maxlength: 200 }, // the course or product asked about
    // replies that were emailed, and private notes of the team
    history: [
      {
        type: { type: String, enum: ['reply', 'note'], required: true },
        subject: String,
        text: { type: String, required: true, maxlength: 5000 },
        by: String,
        at: { type: Date, default: Date.now }
      }
    ],
    status: {
      type: String,
      enum: ['NEW', 'IN_REVIEW', 'REPLIED', 'ARCHIVED'],
      default: 'NEW'
    }
  },
  {
    timestamps: true
  }
);

const ContactMessage = mongoose.model('ContactMessage', contactMessageSchema);

module.exports = ContactMessage;
