const { Resend } = require('resend');

/* Shared by the emails about enquiries and orders. */
const SUPPORT = 'support@stemsage.cc';
const inboxes = () => (process.env.CONTACT_EMAILS || SUPPORT).split(',').map((a) => a.trim()).filter(Boolean);
const escape = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const html = (t) => escape(t).replace(/\r?\n/g, '<br>');

const send = async (mail) => {
  if (!process.env.RESEND_API_KEY) throw new Error('RESEND_API_KEY is not configured.');
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send(mail);
  if (error) throw new Error(error.message || 'Email could not be sent.');
};

/* The white STEMSAGE card. text and extra must already be safe HTML. */
const frame = (text, extra = '') => `<!doctype html>
<html><body style="margin:0;background:#EDF1F7;font-family:Arial,Helvetica,sans-serif;color:#0F1B3D">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:12px;border-top:4px solid #C8250E"><tr><td style="padding:32px">
<p style="margin:0 0 24px;font-size:20px;font-weight:bold">STEMSAGE</p>
<p style="margin:0;font-size:16px;line-height:1.6">${text}</p>
${extra}
</td></tr></table></td></tr></table></body></html>`;

module.exports = { SUPPORT, inboxes, html, send, frame };
