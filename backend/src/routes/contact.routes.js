
const express = require('express');
const router = express.Router();
const adminRouter = express.Router();
const ContactMessage = require('../models/ContactMessage');
const rateLimit = require('express-rate-limit');
const { sendNotice, sendReply } = require('../services/enquiryEmail.service');
const { protect, requireAdmin } = require('../middleware/auth.middleware');

// a whole school can share one address, so the limit is wide
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 30,
  message: { success: false, message: 'Too many messages. Please try again later or call us.' },
  standardHeaders: true,
  legacyHeaders: false
});

const short = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/* School, topics and course or product. Older enquiries only have them inside the
   text that the website forms write, so they are read from there. */
const details = (e) => {
  const oldDemo = /^Demo request: (.+)/.exec(e.subject);
  const wants = /^Wants to see: (.+)$/m.exec(e.message)?.[1];
  return {
    ...e,
    kind: e.kind || (oldDemo ? 'demo' : 'contact'),
    school: e.school || oldDemo?.[1] || '',
    interests: e.interests?.length ? e.interests : oldDemo && wants && wants !== 'Not decided yet' ? wants.split(', ') : [],
    about: e.about || /know more about this (?:course|product): (.+?)\.(?:\s|$)/.exec(e.message)?.[1] || '',
    history: e.history || []
  };
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * @route   POST /api/contact
 * @desc    Submit a new contact message
 * @access  Public
 */
router.post('/', contactLimiter, async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Name is required.'
      });
    }

    if (!email || typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Email is required.'
      });
    }

    if (!subject || typeof subject !== 'string' || !subject.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Subject is required.'
      });
    }

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Message is required.'
      });
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone && typeof phone === 'string' ? phone.trim() : '';
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    if (trimmedMessage.length < 20) {
      return res.status(400).json({
        success: false,
        message: 'Message must be at least 20 characters long.'
      });
    }

    if (trimmedName.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Name cannot exceed 100 characters.'
      });
    }

    if (trimmedSubject.length > 200) {
      return res.status(400).json({
        success: false,
        message: 'Subject cannot exceed 200 characters.'
      });
    }

    if (trimmedMessage.length > 5000) {
      return res.status(400).json({
        success: false,
        message: 'Message cannot exceed 5000 characters.'
      });
    }

    // Save enquiry to MongoDB
    let newEnquiry;

    try {
      newEnquiry = await ContactMessage.create({
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        subject: trimmedSubject,
        message: trimmedMessage,
        kind: req.body.kind === 'demo' ? 'demo' : 'contact',
        school: short(req.body.school, 150),
        interests: (Array.isArray(req.body.interests) ? req.body.interests : []).slice(0, 12).map((t) => short(t, 100)).filter(Boolean),
        about: short(req.body.about, 200)
      });
    } catch (dbError) {
      console.error('Error saving contact message to MongoDB:', dbError.message);

      return res.status(500).json({
        success: false,
        message: 'Unable to send your message. Please try again later.'
      });
    }

    // The enquiry is saved and shows in the admin panel, so a mail problem is ours,
    // not the visitor's.
    try {
      await sendNotice(newEnquiry);
    } catch (mailError) {
      console.error('Error sending enquiry notice:', mailError.message);
    }

    return res.status(201).json({
      success: true,
      message: 'Your message has been sent successfully.',
      data: {
        id: newEnquiry._id
      }
    });

  } catch (error) {
    console.error('Unexpected error in POST /api/contact:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to send your message. Please try again later.'
    });
  }
});

/* ==================== ADMIN ROUTES ==================== */

/**
 * @route   GET /api/admin/contact
 * @desc    Get all contact messages
 * @access  Admin
 */
adminRouter.get('/', protect, requireAdmin, async (req, res) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 }).lean();

    return res.status(200).json({
      success: true,
      count: messages.length,
      data: messages.map(details)
    });
  } catch (error) {
    console.error('Admin fetch contact messages error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Server error fetching contact messages.'
    });
  }
});

/**
 * @route   PATCH /api/admin/contact/:id/status
 * @desc    Update contact message status
 * @access  Admin
 */
adminRouter.patch('/:id/status', protect, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['NEW', 'IN_REVIEW', 'REPLIED', 'ARCHIVED'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value.'
      });
    }

    const message = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Contact message not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Status updated.',
      data: details(message.toObject())
    });
  } catch (error) {
    console.error('Admin update contact status error:', error.message);

    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

const addToHistory = (id, entry, status) =>
  ContactMessage.findByIdAndUpdate(id, { $push: { history: entry }, ...(status && { $set: { status } }) }, { new: true, runValidators: true });

/**
 * @route   POST /api/admin/contact/:id/reply
 * @desc    Email an answer to the visitor and keep it with the enquiry
 * @access  Admin
 */
adminRouter.post('/:id/reply', protect, requireAdmin, async (req, res) => {
  const text = typeof req.body.text === 'string' ? req.body.text.trim() : '';
  const subject = short(req.body.subject, 200).replace(/\s+/g, ' ');
  if (!text) return res.status(400).json({ success: false, message: 'Please write your reply.' });
  if (!subject) return res.status(400).json({ success: false, message: 'Please write a subject.' });
  if (text.length > 5000) return res.status(400).json({ success: false, message: 'The reply is too long. Please keep it under 5000 characters.' });

  let enquiry;
  try {
    enquiry = await ContactMessage.findById(req.params.id);
  } catch { /* not a real id */ }
  if (!enquiry) return res.status(404).json({ success: false, message: 'This enquiry no longer exists.' });

  try {
    await sendReply(enquiry, { subject, text });
  } catch (error) {
    console.error('Error sending reply:', error.message);
    return res.status(502).json({ success: false, message: 'The email could not be sent. Nothing was sent, so please try again.' });
  }

  try {
    const saved = await addToHistory(enquiry._id, { type: 'reply', subject, text, by: req.user.name }, 'REPLIED');
    return res.status(200).json({ success: true, message: `Reply sent to ${enquiry.email}`, data: details(saved.toObject()) });
  } catch (error) {
    console.error('Reply was sent but not saved:', error.message);
    return res.status(500).json({ success: false, message: 'The email was sent, but it could not be saved here. Do not send it again.' });
  }
});

/**
 * @route   POST /api/admin/contact/:id/notes
 * @desc    Add a private note. It is never emailed.
 * @access  Admin
 */
adminRouter.post('/:id/notes', protect, requireAdmin, async (req, res) => {
  const text = typeof req.body.text === 'string' ? req.body.text.trim() : '';
  if (!text) return res.status(400).json({ success: false, message: 'Please write your note.' });
  try {
    const saved = await addToHistory(req.params.id, { type: 'note', text: text.slice(0, 5000), by: req.user.name });
    if (!saved) return res.status(404).json({ success: false, message: 'This enquiry no longer exists.' });
    return res.status(200).json({ success: true, message: 'Note saved', data: details(saved.toObject()) });
  } catch (error) {
    console.error('Error saving note:', error.message);
    return res.status(400).json({ success: false, message: 'The note could not be saved.' });
  }
});

/**
 * @route   DELETE /api/admin/contact/:id
 * @desc    Delete a contact message
 * @access  Admin
 */
adminRouter.delete('/:id', protect, requireAdmin, async (req, res) => {
  try {
    const message = await ContactMessage.findByIdAndDelete(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Contact message not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Contact message deleted successfully.'
    });
  } catch (error) {
    console.error('Admin delete contact message error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Server error deleting contact message.'
    });
  }
});

module.exports = {
  publicRouter: router,
  adminRouter
};
