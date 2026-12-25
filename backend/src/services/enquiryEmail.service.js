const { SUPPORT, inboxes, html, send, frame } = require('./mail');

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
    html: frame(html(text), `<p style="margin:32px 0 6px;padding-top:20px;border-top:1px solid #CBD5E1;font-size:13px;font-weight:bold;color:#475569">Your enquiry of ${when}</p>
<p style="margin:0;font-size:13px;line-height:1.6;color:#475569">${html(e.message)}</p>`)
  });
};

module.exports = { sendNotice, sendReply };
