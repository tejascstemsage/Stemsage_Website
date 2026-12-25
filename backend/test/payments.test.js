/* Paying for an order: our details, the customer's screenshot, and the check in the admin panel. */
const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

process.env.JWT_SECRET = 'test-secret';
process.env.RESEND_API_KEY = 're_test';
process.env.SITE_URL = 'https://stemsage.cc';
const uri = process.env.PAYMENT_MONGO_URI || 'mongodb://127.0.0.1:27017/stemsage_payment_test';
if (!/_test(\?|$)/.test(uri)) throw new Error('Refusing to run: the database name must end in _test');
const sent = [];
let mailDown = false;
const rPath = require.resolve('resend');
require.cache[rPath] = { id: rPath, filename: rPath, loaded: true, exports: { Resend: class { constructor() { this.emails = { send: async (m) => { if (mailDown) return { error: { message: 'down' } }; sent.push(m); return { data: { id: '1' } }; } }; } } } };

const app = require('../app');
const Order = require('../src/models/Order');
const PaymentProof = require('../src/models/PaymentProof');
const Product = require('../src/models/Product');
const User = require('../src/models/User');
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
let server; let base; let admin; let user; let kit;
const call = async (path, body, token, method = 'POST') => {
  const r = await fetch(`${base}/api${path}`, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, ...(body && { body: JSON.stringify(body) }) });
  return { status: r.status, body: await r.json() };
};
const proof = async (token, reference = '', data = PNG, type = 'image/png') => {
  const form = new FormData(); form.append('token', token); form.append('reference', reference); form.append('file', new Blob([data], { type }), 'a.png');
  const r = await fetch(`${base}/api/orders/payment/proof`, { method: 'POST', body: form });
  return { status: r.status, body: await r.json() };
};
const place = async () => (await call('/orders', { productId: String(kit._id), quantity: 1, customer: { name: 'Asha Patil', email: 'asha@example.com', phone: '9876543210' }, shippingAddress: { line1: '12 Main Road', city: 'Shirpur', state: 'Maharashtra', pincode: '425405' } })).body.data;
const bank = { accountName: 'Test Account', accountNumber: '123456789012', ifsc: 'test0123456', bankName: 'Test Bank' };
const upi = { upiId: 'test@okbank', upiName: 'Test Account' };
const save = (body, token = admin) => call('/admin/payment-settings', { password: 'Robot arm 42', ...body }, token, 'PUT');

before(async () => {
  await mongoose.connect(uri); await mongoose.connection.dropDatabase(); await Order.init();
  server = app.listen(0); base = `http://127.0.0.1:${server.address().port}`;
  const { generateToken } = require('../src/utils/jwt');
  admin = generateToken({ userId: (await User.create({ name: 'Harshal', email: 'h@example.com', role: 'admin', isActive: true, password: await bcrypt.hash('Robot arm 42', 4) }))._id });
  user = generateToken({ userId: (await User.create({ name: 'Visitor', email: 'v@example.com', isActive: true }))._id });
  kit = await Product.create({ title: 'My STEM Box', slug: 'box', price: 2999 });
});
after(async () => { server.close(); await mongoose.connection.dropDatabase(); await mongoose.disconnect(); });
beforeEach(() => { sent.length = 0; mailDown = false; });

test('without payment details, orders work as before', async () => {
  const o = await place();
  assert.equal(o.payToken, undefined);
  assert.match(sent.find((m) => m.to[0] === 'asha@example.com').text, /contact you to confirm/);
});

test('only an admin with the password can say where the money goes, and the team hears of it', async () => {
  assert.equal((await save({ ...upi }, null)).status, 401);
  assert.equal((await save({ ...upi }, user)).status, 403);
  assert.equal((await save({ ...upi, password: 'wrong' })).status, 403);
  assert.equal((await save({ upiId: 'nope', upiName: 'x' })).status, 400);
  assert.equal((await save({ ...bank, accountNumber: '12' })).status, 400);
  assert.equal((await save({ ...bank, ifsc: 'ABCD1234567' })).status, 400);
  assert.equal((await save({ qrImage: 'https://evil.example/qr.png' })).status, 400);
  assert.equal((await call('/orders/payment/ready', null, null, 'GET')).body.data.ready, false);
  assert.equal(sent.length, 0);

  const r = await save({ ...upi, ...bank });
  assert.equal(r.status, 200); assert.equal(r.body.data.ifsc, 'TEST0123456');
  assert.equal(sent.length, 1); assert.match(sent[0].text, /ending in 9012/); assert.doesNotMatch(sent[0].text, /123456789012/);
  assert.equal((await call('/orders/payment/ready', null, null, 'GET')).body.data.ready, true);
});

test('the customer pays, sends a screenshot, and the admin decides', async () => {
  const { payToken, orderNumber } = await place();
  assert.ok(sent.find((m) => m.to[0] === 'asha@example.com').text.includes(`https://stemsage.cc/payment#token=${payToken}`));
  assert.equal((await call('/orders/payment', { token: 'a'.repeat(48) })).status, 404);
  assert.equal((await call('/orders/payment', { token: { $ne: null } })).status, 404);

  let v = (await call('/orders/payment', { token: payToken })).body.data;
  assert.deepEqual([v.total, v.methods.upi.id, v.methods.bank.accountNumber, v.canSend], [2999, 'test@okbank', '123456789012', true]);
  assert.doesNotMatch(JSON.stringify(v), /asha@|9876543210|Main Road/);

  assert.equal((await proof(payToken, '', Buffer.from('<script>alert(1)</script>'))).status, 400); // not really a picture
  assert.equal((await proof('x')).status, 404);
  assert.equal(await PaymentProof.countDocuments(), 0);
  sent.length = 0;
  v = await proof(payToken, '412345678901');
  assert.equal(v.status, 201); assert.equal(v.body.data.paymentStatus, 'review');
  assert.equal(sent.length, 2); assert.ok(sent.some((m) => /Payment to check/.test(m.subject) && /412345678901/.test(m.text)));

  const row = (await call('/admin/orders', null, admin, 'GET')).body.data.find((o) => o.orderNumber === orderNumber);
  assert.equal(row.payToken, undefined); assert.equal(row.proofs[0].reference, '412345678901');
  const url = `${base}/api/admin/orders/${row._id}/proofs/${row.proofs[0]._id}`;
  assert.equal((await fetch(url)).status, 401);
  assert.equal((await fetch(url, { headers: { Authorization: `Bearer ${user}` } })).status, 403);
  const pic = await fetch(url, { headers: { Authorization: `Bearer ${admin}` } });
  assert.equal(pic.headers.get('content-type'), 'image/png'); assert.ok(Buffer.from(await pic.arrayBuffer()).equals(PNG));

  const decide = (body, token = admin) => call(`/admin/orders/${row._id}/payment`, body, token);
  assert.equal((await decide({ received: true }, user)).status, 403);
  assert.equal((await decide({ received: 'yes' })).status, 400);
  sent.length = 0;
  let r = await decide({ received: false, reason: 'The amount was ₹299, not ₹2,999.' });
  assert.deepEqual([r.body.data.paymentStatus, r.body.data.status, r.body.data.payToken], ['failed', 'new', undefined]);
  assert.ok(sent[0].text.includes('₹299,') && sent[0].text.includes(payToken));
  assert.equal((await call('/orders/payment', { token: payToken })).body.data.reason, 'The amount was ₹299, not ₹2,999.');

  await proof(payToken);
  mailDown = true;
  r = await decide({ received: true });
  assert.deepEqual([r.body.data.paymentStatus, r.body.data.status, r.body.mailFailed], ['paid', 'confirmed', true]);
  mailDown = false;
  v = (await call('/orders/payment', { token: payToken })).body.data;
  assert.deepEqual([v.canSend, v.methods, v.reason], [false, null, undefined]);
  assert.equal((await proof(payToken)).status, 409); // paid already
  assert.equal(await PaymentProof.countDocuments(), 2);
  assert.equal((await decide({ received: false })).status, 400);

  await call(`/admin/orders/${row._id}`, null, admin, 'DELETE');
  assert.equal(await PaymentProof.countDocuments(), 0);
});

test('customers find their orders again, and nobody else does', async () => {
  const placed = await place();
  await Order.updateOne({ orderNumber: placed.orderNumber }, { $unset: { payToken: 1 } }); // an order from before
  const find = (orderNumber, email) => call('/orders/find', { orderNumber, email });
  const found = await find(` ${placed.orderNumber.toLowerCase()} `, 'Asha@Example.com');
  assert.equal((await call('/orders/payment', { token: found.body.data.token })).body.data.orderNumber, placed.orderNumber);
  const a = await find(placed.orderNumber, 'other@example.com'); const b = await find('SS-20200101-AAAAAA', 'asha@example.com');
  assert.deepEqual([a.status, a.body], [b.status, b.body]); assert.equal(a.status, 404);
  assert.equal((await find({ $ne: null }, { $ne: null })).status, 404);

  const { generateToken } = require('../src/utils/jwt');
  const asha = await User.create({ name: 'Asha Patil', email: 'asha@example.com', isActive: true, isEmailVerified: false });
  const token = generateToken({ userId: asha._id });
  assert.equal((await call('/orders/mine', null, null, 'GET')).status, 401);
  assert.equal((await call('/orders/mine', null, token, 'GET')).status, 403); // not her email until she confirms it
  await User.updateOne({ _id: asha._id }, { isEmailVerified: true });
  const mine = (await call('/orders/mine', null, token, 'GET')).body.data;
  assert.equal(mine.length, await Order.countDocuments({ 'customer.email': 'asha@example.com' }));
  assert.equal(mine[0].orderNumber, placed.orderNumber); assert.equal(mine[0].payNow, true); assert.equal(mine[0].token, found.body.data.token);
  await User.updateOne({ email: 'v@example.com' }, { isEmailVerified: true });
  assert.deepEqual((await call('/orders/mine', null, user, 'GET')).body.data, []);
});

test('at most five screenshots, and none for a cancelled order', async () => {
  const { payToken, orderNumber } = await place();
  for (let i = 0; i < 5; i++) assert.equal((await proof(payToken)).status, 201);
  assert.equal((await proof(payToken)).status, 409);
  const other = await place();
  await Order.updateOne({ orderNumber: other.orderNumber }, { status: 'cancelled' });
  assert.equal((await proof(other.payToken)).status, 409);
  assert.equal((await Order.findOne({ orderNumber })).proofs.length, 5);
});
