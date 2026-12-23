
const express = require('express');
const router = express.Router();
const adminRouter = express.Router();
const ContactMessage = require('../models/ContactMessage');
const { Resend } = require('resend');
const { protect, requireAdmin } = require('../middleware/auth.middleware');

const resend = new Resend(process.env.RESEND_API_KEY);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * @route   POST /api/contact
 * @desc    Submit a new contact message
 * @access  Public
 */
router.post('/', async (req, res) => {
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
        message: trimmedMessage
      });
    } catch (dbError) {
      console.error('Error saving contact message to MongoDB:', dbError.message);

      return res.status(500).json({
        success: false,
        message: 'Unable to send your message. Please try again later.'
      });
    }

    // Send notification email through Resend
    try {
      if (!process.env.RESEND_API_KEY) {
        throw new Error('RESEND_API_KEY is not configured.');
      }

      const submissionDate = newEnquiry.createdAt
        ? new Date(newEnquiry.createdAt).toISOString()
        : new Date().toISOString();

      const { data, error } = await resend.emails.send({
        from: 'STEMSAGE Website <noreply@stemsage.cc>',
        to: [process.env.CONTACT_EMAILS || 'support@stemsage.cc'],
        replyTo: trimmedEmail,
        subject: `New STEMSAGE Enquiry: ${trimmedSubject}`,
        text: `New enquiry received from STEMSAGE Website:

Name: ${trimmedName}
Email: ${trimmedEmail}
Phone: ${trimmedPhone || 'Not provided'}
Subject: ${trimmedSubject}

Message:
${trimmedMessage}

Submission Date/Time: ${submissionDate}`
      });

      if (error) {
        throw new Error(error.message || 'Resend email delivery request failed.');
      }

      console.log('Contact notification email accepted by Resend:', data?.id);
    } catch (mailError) {
      console.error('Error sending contact email via Resend:', mailError.message);

      return res.status(500).json({
        success: false,
        message: 'Unable to send your message. Please try again later.'
      });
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
    const messages = await ContactMessage.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: messages.length,
      data: messages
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
      message: 'Contact message status updated.',
      data: message
    });
  } catch (error) {
    console.error('Admin update contact status error:', error.message);

    return res.status(400).json({
      success: false,
      message: error.message
    });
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
