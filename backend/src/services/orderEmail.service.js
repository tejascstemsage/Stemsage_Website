const { SUPPORT, inboxes, html, siteUrl, send, frame, button } = require('./mail');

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

const payLink = (o) => `${siteUrl()}/payment#token=${o.payToken}`;

// link: { href, label } for a red button
const toCustomer = (o, subject, words, link) => {
  const text = `Hello ${o.customer.name},\n\n${words}`;
  const end = 'Questions? Reply to this email.';
  const rows = facts(o).map(([k, v]) => `<tr><td style="padding:9px 16px 9px 0;border-bottom:1px solid #E2E8F0;color:#475569;vertical-align:top;white-space:nowrap">${k}</td><td style="padding:9px 0;border-bottom:1px solid #E2E8F0;font-weight:bold">${html(v)}</td></tr>`).join('');
  return send({
    from: FROM,
    to: [o.customer.email],
    replyTo: SUPPORT,
    subject,
    text: `${text}\n\n${link ? `${link.label}: ${link.href}\n\n` : ''}${facts(o).map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${end}\n\nSTEMSAGE`,
    html: frame(html(text), `${link ? button(link.href, link.label) : ''}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0 0;font-size:15px;line-height:1.5;border-top:1px solid #E2E8F0">${rows}</table><p style="margin:24px 0 0;font-size:14px;color:#475569">${end}</p>`)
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

const sendOrderReceived = (o, canPay) => canPay
  ? toCustomer(o, `Pay for your order ${o.orderNumber}`, `Thank you for your order. To confirm it, please pay ${rupees(o.totalAmount)} by UPI or bank transfer, and send us the payment screenshot on the same page.\n\nAlready sent it? Then you can ignore this email.`, { href: payLink(o), label: 'Pay and Send Screenshot' })
  : toCustomer(o, `We have your order ${o.orderNumber}`, 'Thank you for your order. We will contact you to confirm it and to arrange the payment.');

const WORDS = {
  confirmed: ['is confirmed', 'Your order is confirmed. We will write to you again when it is on the way.'],
  shipped: ['is on the way', 'Your order is on the way to you.'],
  delivered: ['is delivered', 'Your order is marked as delivered. If anything is missing or damaged, reply to this email.'],
  cancelled: ['is cancelled', 'Your order is cancelled.']
};

/* After a change in the admin panel. message: extra words from the team. */
const sendOrderUpdate = (o, message) => {
  const [short, words] = (o.status === 'confirmed' && o.paymentStatus === 'paid' && ['is confirmed', 'We received your payment, and your order is confirmed. We will write to you again when it is on the way.']) || WORDS[o.status] || ['has an update', 'Here is an update about your order.'];
  return toCustomer(o, `Your STEMSAGE order ${o.orderNumber} ${short}`, message ? `${words}\n\n${message}` : words);
};

/* A screenshot has arrived. */
const sendPaymentToCheck = (o, reference) =>
  send({
    from: FROM,
    to: inboxes(),
    replyTo: o.customer.email,
    subject: `Payment to check: ${o.orderNumber}, ${rupees(o.totalAmount)}`,
    text: `${o.customer.name} has sent a payment screenshot.\n\nOrder number: ${o.orderNumber}\nAmount: ${rupees(o.totalAmount)}\nTransaction ID: ${reference || 'Not given'}\nPhone: ${o.customer.phone}\n\nFirst check your bank or UPI app for the money. Then open Orders in the admin panel.`
  });

const sendPaymentReceivedForCheck = (o) =>
  toCustomer(o, `We are checking your payment for ${o.orderNumber}`, 'Thank you. We have your payment screenshot. We will check it and write to you when your order is confirmed.');

const sendPaymentNotFound = (o, reason) =>
  toCustomer(o, `We could not confirm your payment for ${o.orderNumber}`, `We could not confirm your payment of ${rupees(o.totalAmount)}.${reason ? `\n\n${reason}` : ''}\n\nPlease check it in your UPI or bank app. If the money has left your account, send us a clear screenshot with the transaction ID, or reply to this email.`, { href: payLink(o), label: 'Open Your Order' });

/* Money goes to these details, so the team always hears about a change. */
const sendSettingsChanged = (s, admin) =>
  send({
    from: 'STEMSAGE Website <noreply@stemsage.cc>',
    to: inboxes(),
    subject: 'The payment details on your website were changed',
    text: `${admin.name} (${admin.email}) changed where customers pay.\n\nUPI ID: ${s.upiId || 'None'}\nOwn QR picture: ${s.qrImage ? 'Yes' : 'No'}\nBank account: ${s.accountNumber ? `${s.bankName}, ending in ${s.accountNumber.slice(-4)}` : 'None'}\n\nIf this was not one of you, open Payment Details in the admin panel now, correct them, and change your passwords.`
  });

module.exports = { sendOrderNotice, sendOrderReceived, sendOrderUpdate, sendPaymentToCheck, sendPaymentReceivedForCheck, sendPaymentNotFound, sendSettingsChanged };
