/* Enquiries: what the forms send, and answering from the admin panel. */
const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

process.env.JWT_SECRET = 'test-secret';
process.env.RESEND_API_KEY = 're_test';
process.env.CONTACT_EMAILS = 'one@stemsage.cc, two@stemsage.cc';
const uri = process.env.ENQUIRY_MONGO_URI || 'mongodb://127.0.0.1:27017/stemsage_enquiry_test';
if (!/_test(\?|$)/.test(uri)) throw new Error('Refusing to run: the database name must end in _test');
const sent = [];
let mailDown = false;
const rPath = require.resolve('resend');
require.cache[rPath] = { id: rPath, filename: rPath, loaded: true, exports: { Resend: class { constructor() { this.emails = { send: async (m) => { if (mailDown) return { error: { message: 'down' } }; sent.push(m); return { data: { id: '1' } }; } }; } } } };

const app = require('../app');
const Enquiry = require('../src/models/ContactMessage');
const User = require('../src/models/User');
let server; let base; let admin; let user;
const call = async (path, body, token, method = 'POST') => {
  const r = await fetch(`${base}/api${path}`, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, ...(body && { body: JSON.stringify(body) }) });
  return { status: r.status, body: await r.json() };
};
const list = async () => (await call('/admin/contact', null, admin, 'GET')).body.data;
const demo = { name: 'Asha Patil', email: 'asha@example.com', phone: '9876543210', subject: 'Demo request: Sunrise School', message: 'Demo request from the website home page.\n\nSchool or institute: Sunrise School\nWants to see: Smart Lab Setup', kind: 'demo', school: 'Sunrise School', interests: ['Smart Lab Setup'] };

before(async () => {
  await mongoose.connect(uri); await mongoose.connection.dropDatabase();
  server = app.listen(0); base = `http://127.0.0.1:${server.address().port}`;
  const { generateToken } = require('../src/utils/jwt');
  admin = generateToken({ userId: (await User.create({ name: 'Harshal', email: 'h@example.com', role: 'admin', isActive: true }))._id });
  user = generateToken({ userId: (await User.create({ name: 'Visitor', email: 'v@example.com', isActive: true }))._id });
});
after(async () => { server.close(); await mongoose.connection.dropDatabase(); await mongoose.disconnect(); });
beforeEach(() => { sent.length = 0; mailDown = false; });

test('form details are kept, older enquiries are understood, and a mail problem is not the visitor\'s', async () => {
  assert.equal((await call('/contact', demo)).status, 201);
  assert.deepEqual(sent[0].to, ['one@stemsage.cc', 'two@stemsage.cc']);
  mailDown = true;
  assert.equal((await call('/contact', { ...demo, kind: { $ne: 1 }, interests: 'x', school: ['y'], subject: 'Products', message: 'I would like to know more about this product: My STEM Box.' })).status, 201);
  await Enquiry.collection.insertOne({ name: 'Old', email: 'o@example.com', subject: 'Demo request: Old School', message: 'Demo request from the website home page.\n\nSchool or institute: Old School\nWants to see: A, B', status: 'NEW', createdAt: new Date(0) });
  const [product, first, old] = await list();
  assert.deepEqual([product.kind, product.about, product.school, product.interests], ['contact', 'My STEM Box', '', []]);
  assert.deepEqual([first.kind, first.school, first.interests], ['demo', 'Sunrise School', ['Smart Lab Setup']]);
  assert.deepEqual([old.kind, old.school, old.interests, old.history], ['demo', 'Old School', ['A', 'B'], []]);
});

test('a reply reaches the visitor and stays with the enquiry; a note stays private', async () => {
  const id = (await list()).find((e) => e.kind === 'demo' && e.school === 'Sunrise School')._id;
  const reply = { subject: 'Your demo\r\nBcc: x@evil.com', text: 'Hello Asha,\n<b>Tuesday</b> at 11?' };
  assert.equal((await call(`/admin/contact/${id}/reply`, reply)).status, 401);
  assert.equal((await call(`/admin/contact/${id}/reply`, reply, user)).status, 403);
  assert.equal((await call(`/admin/contact/${id}/reply`, { ...reply, text: '  ' }, admin)).status, 400);
  assert.equal((await call('/admin/contact/nope/reply', reply, admin)).status, 404);

  mailDown = true;
  assert.equal((await call(`/admin/contact/${id}/reply`, reply, admin)).status, 502);
  assert.equal((await Enquiry.findById(id)).history.length, 0);
  mailDown = false;

  const r = await call(`/admin/contact/${id}/reply`, reply, admin);
  assert.equal(r.status, 200); assert.equal(r.body.data.status, 'REPLIED');
  assert.equal(sent.length, 1);
  assert.deepEqual([sent[0].to, sent[0].replyTo, sent[0].subject], [['asha@example.com'], 'support@stemsage.cc', 'Your demo Bcc: x@evil.com']);
  assert.match(sent[0].html, /&lt;b&gt;Tuesday/); assert.match(sent[0].text, /School or institute: Sunrise School/);

  const n = await call(`/admin/contact/${id}/notes`, { text: 'Called, busy until Monday' }, admin);
  assert.equal(n.body.data.status, 'REPLIED'); assert.equal(sent.length, 1);
  assert.deepEqual(n.body.data.history.map((h) => [h.type, h.by]), [['reply', 'Harshal'], ['note', 'Harshal']]);
  assert.equal((await call(`/admin/contact/${id}/status`, { status: 'IN_REVIEW' }, admin, 'PATCH')).body.data.history.length, 2);
});
