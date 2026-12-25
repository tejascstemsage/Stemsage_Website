const { Resend } = require('resend');

const SUPPORT = 'support@stemsage.cc';
const inboxes = () => (process.env.CONTACT_EMAILS || SUPPORT).split(',').map((a) => a.trim()).filter(Boolean);
const escape = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const html = (t) => escape(t).replace(/\r?\n/g, '<br>');

const send = async (mail) => {
  if (!process.env.RESEND_API_KEY) throw new Error('RESEND_API_KEY is not configured.');
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send(mail);
  if (error) throw new Error(error.message || 'Email could not be sent.');
};

/* Tells the team about a new enquiry. */
const sendNotice = (e) =>
  send({
    from: 'STEMSAGE Website <noreply@stemsage.cc>',
    to: inboxes(),
    replyTo: e.email,
    subject: `New STEMSAGE Enquiry: ${e.subject}`,
    text: `New enquiry received from STEMSAGE Website:

Name: ${e.name}
Email: ${e.email}
Phone: ${e.phone || 'Not provided'}
Subject: ${e.subject}

Message:
${e.message}

Submission Date/Time: ${e.createdAt.toISOString()}`
  });

/* A reply written in the admin panel. The visitor's answer goes to the support inbox. */
const sendReply = (e, { subject, text }) => {
  const when = e.createdAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
  return send({
    from: 'STEMSAGE <noreply@stemsage.cc>',
    to: [e.email],
    replyTo: SUPPORT,
    subject,
    text: `${text}\n\n\nYour enquiry of ${when}:\n${e.message}`,
    html: `<!doctype html>
<html><body style="margin:0;background:#EDF1F7;font-family:Arial,Helvetica,sans-serif;color:#0F1B3D">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:12px;border-top:4px solid #C8250E"><tr><td style="padding:32px">
<p style="margin:0 0 24px;font-size:20px;font-weight:bold">STEMSAGE</p>
<p style="margin:0;font-size:16px;line-height:1.6">${html(text)}</p>
<p style="margin:32px 0 6px;padding-top:20px;border-top:1px solid #CBD5E1;font-size:13px;font-weight:bold;color:#475569">Your enquiry of ${when}</p>
<p style="margin:0;font-size:13px;line-height:1.6;color:#475569">${html(e.message)}</p>
</td></tr></table></td></tr></table></body></html>`
  });
};

module.exports = { sendNotice, sendReply };
