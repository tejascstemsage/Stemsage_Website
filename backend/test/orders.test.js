/* Placing an order on the website and handling it in the admin panel. */
const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

process.env.JWT_SECRET = 'test-secret';
process.env.RESEND_API_KEY = 're_test';
const uri = process.env.ORDER_MONGO_URI || 'mongodb://127.0.0.1:27017/stemsage_order_test';
if (!/_test(\?|$)/.test(uri)) throw new Error('Refusing to run: the database name must end in _test');
const sent = [];
let mailDown = false;
const rPath = require.resolve('resend');
require.cache[rPath] = { id: rPath, filename: rPath, loaded: true, exports: { Resend: class { constructor() { this.emails = { send: async (m) => { if (mailDown) return { error: { message: 'down' } }; sent.push(m); return { data: { id: '1' } }; } }; } } } };

const app = require('../app');
const Order = require('../src/models/Order');
const Product = require('../src/models/Product');
const User = require('../src/models/User');
let server; let base; let admin; let user; let kit; let lab;
const call = async (path, body, token, method = 'POST') => {
  const r = await fetch(`${base}/api${path}`, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, ...(body && { body: JSON.stringify(body) }) });
  return { status: r.status, body: await r.json() };
};
const order = (over = {}) => ({ productId: String(kit._id), quantity: 2, customer: { name: 'Asha <b>Patil', email: 'asha@example.com', phone: '9876543210' }, shippingAddress: { line1: '12 Main Road', line2: '', city: 'Shirpur', state: 'Maharashtra', pincode: '425405', country: 'India' }, notes: '', ...over });

before(async () => {
  await mongoose.connect(uri); await mongoose.connection.dropDatabase();
  server = app.listen(0); base = `http://127.0.0.1:${server.address().port}`;
  const { generateToken } = require('../src/utils/jwt');
  admin = generateToken({ userId: (await User.create({ name: 'Harshal', email: 'h@example.com', role: 'admin', isActive: true }))._id });
  user = generateToken({ userId: (await User.create({ name: 'Visitor', email: 'v@example.com', isActive: true }))._id });
  kit = await Product.create({ title: 'My STEM Box', slug: 'box', price: 2999 });
  lab = await Product.create({ title: 'Lab', slug: 'lab', price: 0 });
});
after(async () => { server.close(); await mongoose.connection.dropDatabase(); await mongoose.disconnect(); });
beforeEach(() => { sent.length = 0; mailDown = false; });

test('an order is saved with the real price, and both sides get an email', async () => {
  const r = await call('/orders', { ...order(), totalAmount: 1 });
  assert.equal(r.status, 201);
  const [saved] = await Order.find();
  assert.deepEqual([saved.orderNumber, saved.totalAmount, saved.status, saved.paymentStatus], [r.body.data.orderNumber, 5998, 'new', 'pending']);
  const mine = sent.find((m) => m.to[0] === 'asha@example.com');
  assert.equal(sent.length, 2); assert.match(mine.html, /₹5,998/); assert.match(mine.html, /&lt;b&gt;Patil/); assert.doesNotMatch(mine.html, /Payment</);
  assert.equal((await call('/orders', order({ productId: String(lab._id) }))).status, 400); // no price, no order
  mailDown = true;
  assert.equal((await call('/orders', order({ notes: { a: 1 } }))).status, 201); // a mail problem does not lose the order
  assert.equal(await Order.countDocuments(), 2);
});

test('the admin moves an order along; the customer hears of it only when asked', async () => {
  const id = (await Order.findOne())._id;
  const put = (body, token = admin) => call(`/admin/orders/${id}`, body, token, 'PUT');
  assert.equal((await put({ status: 'confirmed' }, null)).status, 401);
  assert.equal((await put({ status: 'confirmed' }, user)).status, 403);
  assert.equal((await put({ status: 'constructor' })).status, 400);
  assert.equal((await put({})).status, 400);

  let r = await put({ status: 'confirmed', paymentStatus: 'paid' });
  assert.equal(r.status, 200); assert.equal(sent.length, 0);
  assert.deepEqual(r.body.data.history.map((h) => [h.text, h.by, h.emailed]), [['Status: Confirmed\nPayment: Paid', 'Harshal', undefined]]);

  mailDown = true;
  r = await put({ status: 'shipped', courier: 'India Post', trackingNumber: 'EM123', notify: true });
  assert.equal(r.body.mailFailed, true); assert.equal(r.body.data.status, 'shipped'); assert.equal(r.body.data.history[1].emailed, false);
  mailDown = false;
  r = await put({ notify: true, message: 'It should reach you by Monday.' });
  assert.equal(r.body.data.history[2].emailed, true); assert.equal(sent.length, 1);
  assert.match(sent[0].subject, /is on the way$/);
  for (const w of ['India Post', 'EM123', 'by Monday', 'Payment: Received', '12 Main Road']) assert.ok(sent[0].text.includes(w), w);

  r = await call(`/admin/orders/${id}/notes`, { text: 'Prefers evening calls' }, admin);
  assert.equal(r.body.data.history.at(-1).type, 'note'); assert.equal(sent.length, 1);
  assert.equal((await call('/admin/orders/nope', { status: 'new' }, admin, 'PUT')).status, 400);
});
