const { SUPPORT, inboxes, html, send, frame } = require('./mail');

const FROM = 'STEMSAGE Store <noreply@stemsage.cc>';
const rupees = (n) => `₹${n.toLocaleString('en-IN')}`;

const address = (o) => {
  const a = o.shippingAddress;
  return [o.customer.name, a.line1, a.line2, `${a.city}, ${a.state} ${a.pincode}`, a.country].filter(Boolean).join('\n');
};

const facts = (o) => [
  ['Order number', o.orderNumber],
  ['Product', o.productTitle],
  ['Quantity', o.quantity],
  ['Total', rupees(o.totalAmount)],
  o.paymentStatus === 'paid' && ['Payment', 'Received'],
  o.courier && ['Courier', o.courier],
  o.trackingNumber && ['Tracking number', o.trackingNumber],
  ['Delivery address', address(o)]
].filter(Boolean);

const toCustomer = (o, subject, words) => {
  const text = `Hello ${o.customer.name},\n\n${words}`;
  const end = 'Questions? Reply to this email.';
  const rows = facts(o).map(([k, v]) => `<tr><td style="padding:9px 16px 9px 0;border-bottom:1px solid #E2E8F0;color:#475569;vertical-align:top;white-space:nowrap">${k}</td><td style="padding:9px 0;border-bottom:1px solid #E2E8F0;font-weight:bold">${html(v)}</td></tr>`).join('');
  return send({
    from: FROM,
    to: [o.customer.email],
    replyTo: SUPPORT,
    subject,
    text: `${text}\n\n${facts(o).map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${end}\n\nSTEMSAGE`,
    html: frame(html(text), `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0 0;font-size:15px;line-height:1.5;border-top:1px solid #E2E8F0">${rows}</table><p style="margin:24px 0 0;font-size:14px;color:#475569">${end}</p>`)
  });
};

/* Tells the team about a new order. */
const sendOrderNotice = (o) =>
  send({
    from: FROM,
    to: inboxes(),
    replyTo: o.customer.email,
    subject: `New Order: ${o.orderNumber}`,
    text: `${facts(o).map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nEmail: ${o.customer.email}\nPhone: ${o.customer.phone}${o.notes ? `\n\nNote from the customer:\n${o.notes}` : ''}\n\nOpen Orders in the admin panel to confirm it.`
  });

const sendOrderReceived = (o) =>
  toCustomer(o, `We have your order ${o.orderNumber}`, 'Thank you for your order. We will contact you to confirm it and to arrange the payment.');

const WORDS = {
  confirmed: ['is confirmed', 'Your order is confirmed. We will write to you again when it is on the way.'],
  shipped: ['is on the way', 'Your order is on the way to you.'],
  delivered: ['is delivered', 'Your order is marked as delivered. If anything is missing or damaged, reply to this email.'],
  cancelled: ['is cancelled', 'Your order is cancelled.']
};

/* After a change in the admin panel. message: extra words from the team. */
const sendOrderUpdate = (o, message) => {
  const [short, words] = WORDS[o.status] || ['has an update', 'Here is an update about your order.'];
  return toCustomer(o, `Your STEMSAGE order ${o.orderNumber} ${short}`, message ? `${words}\n\n${message}` : words);
};

module.exports = { sendOrderNotice, sendOrderReceived, sendOrderUpdate };
