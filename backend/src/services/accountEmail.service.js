const { Resend } = require('resend');

const FROM = 'STEMSAGE <noreply@stemsage.cc>';

/* Links in emails always point at our own site, never at a host taken from the request. */
const siteUrl = () =>
  (process.env.SITE_URL || (process.env.FRONTEND_URL || '').split(',')[0].trim() || 'https://stemsage.cc').replace(/\/+$/, '');

/* No text typed by a visitor (such as a name) goes into these emails, so the sign-up
   form cannot be used to send someone else's message from our address. */
const page = ({ heading, text, button, link, note }) => `<!doctype html>
<html><body style="margin:0;background:#EDF1F7;font-family:Arial,Helvetica,sans-serif;color:#0F1B3D">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:12px;border-top:4px solid #C8250E"><tr><td style="padding:36px 32px">
<p style="margin:0 0 24px;font-size:20px;font-weight:bold">STEMSAGE</p>
<h1 style="margin:0 0 14px;font-size:26px;line-height:1.25">${heading}</h1>
<p style="margin:0 0 26px;font-size:16px;line-height:1.6;color:#475569">${text}</p>
<a href="${link}" style="display:inline-block;background:#C8250E;color:#ffffff;text-decoration:none;font-size:16px;font-weight:bold;padding:14px 28px;border-radius:8px">${button}</a>
<p style="margin:26px 0 0;font-size:14px;line-height:1.6;color:#475569">${note}</p>
<p style="margin:18px 0 0;font-size:13px;line-height:1.6;color:#475569">If the button does not work, open this link:<br><a href="${link}" style="color:#C8250E;word-break:break-all">${link}</a></p>
</td></tr></table></td></tr></table></body></html>`;

const send = async (to, subject, content) => {
  if (!process.env.RESEND_API_KEY) {
    throw new Error('RESEND_API_KEY is not configured.');
  }
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: FROM,
    to: [to],
    subject,
    html: page(content),
    text: `${content.heading}\n\n${content.text}\n\n${content.link}\n\n${content.note}`
  });
  if (error) {
    throw new Error(error.message || 'Email could not be sent.');
  }
};

/* Tokens sit after "#", so they are not sent to servers or saved in their logs. */
const sendVerification = (to, token) =>
  send(to, 'Confirm your email for STEMSAGE', {
    heading: 'Confirm your email',
    text: 'Someone used this email address to create a STEMSAGE account. If it was you, confirm your email to finish.',
    button: 'Confirm my email',
    link: `${siteUrl()}/verify-email#token=${token}`,
    note: 'This link works for 24 hours. If you did not create an account, ignore this email and nothing will happen.'
  });

const sendAlreadyRegistered = (to) =>
  send(to, 'You already have a STEMSAGE account', {
    heading: 'You already have an account',
    text: 'Someone tried to create a STEMSAGE account with this email address, but you already have one. You can log in with Google or with your password.',
    button: 'Log in',
    link: `${siteUrl()}/login`,
    note: 'Forgot your password? Choose "Forgot password?" on the log in page. If this was not you, you can ignore this email.'
  });

const sendPasswordReset = (to, token) =>
  send(to, 'Reset your STEMSAGE password', {
    heading: 'Choose a new password',
    text: 'We received a request to set a new password for your STEMSAGE account.',
    button: 'Set a new password',
    link: `${siteUrl()}/reset-password#token=${token}`,
    note: 'This link works for 1 hour. If you did not ask for this, ignore this email. Your password stays the same.'
  });

module.exports = { sendVerification, sendAlreadyRegistered, sendPasswordReset };
