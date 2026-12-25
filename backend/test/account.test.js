/* Customer accounts, against a real MongoDB. Run:
   MONGO_URI=mongodb://127.0.0.1:27017/stemsage_test npm test
   The database is wiped, so its name must end in "_test". */
const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

process.env.JWT_SECRET = 'test-secret';
process.env.RESEND_API_KEY = 're_test';
process.env.SITE_URL = 'https://stemsage.cc';
const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/stemsage_test';
if (!/_test(\?|$)/.test(uri)) throw new Error('Refusing to run: the database name must end in _test');

// no real email leaves the tests
const sent = [];
let mailDown = false;
const resendPath = require.resolve('resend');
require.cache[resendPath] = { id: resendPath, filename: resendPath, loaded: true, exports: { Resend: class { constructor() { this.emails = { send: async (m) => { if (mailDown) return { error: { message: 'down' } }; sent.push(m); return { data: { id: '1' } }; } }; } } } };
// Google tokens: the "credential" is the payload itself
let google = null;
const gPath = require.resolve('../src/services/googleAuth.service');
require.cache[gPath] = { id: gPath, filename: gPath, loaded: true, exports: { verifyGoogleToken: async () => google } };

const app = require('../app');
const User = require('../src/models/User');
const Blog = require('../src/models/Blog');
let server; let base; let ip = 0;
const call = async (path, body, { token, method = 'POST', from } = {}) => {
  const r = await fetch(`${base}/api${path}`, { method, headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': from || `10.0.${ip >> 8}.${ip++ & 255}`, ...(token && { Authorization: `Bearer ${token}` }) }, ...(method !== 'GET' && { body: JSON.stringify(body) }) });
  return { status: r.status, body: await r.json().catch(() => ({})) };
};
const linkToken = (m) => /#token=([a-f0-9]{64})/.exec(m.text)[1];
const wait = async (n) => { for (let i = 0; i < 60 && sent.length < n; i++) await new Promise((r) => setTimeout(r, 25)); };
let n = 0;
const fresh = () => `user${++n}@example.com`;
const PASS = 'Robot arm 42';
const signUp = async (email = fresh(), password = PASS) => {
  await call('/auth/register', { name: 'Asha Patil', email, password });
  await call('/auth/verify-email', { token: linkToken(sent.at(-1)) });
  return email;
};

before(async () => { await mongoose.connect(uri); await mongoose.connection.dropDatabase(); await User.init(); server = app.listen(0); base = `http://127.0.0.1:${server.address().port}`; });
after(async () => { server.close(); await mongoose.connection.dropDatabase(); await mongoose.disconnect(); });
beforeEach(() => { sent.length = 0; mailDown = false; });

test('sign up, confirm, log in, open profile', async () => {
  const email = fresh();
  const r = await call('/auth/register', { name: '  Asha Patil ', email: `  ${email.toUpperCase()} `, password: PASS });
  assert.equal(r.status, 200); assert.equal(sent.length, 1); assert.deepEqual(sent[0].to, [email]);
  assert.ok(sent[0].text.includes('https://stemsage.cc/verify-email#token='));
  const saved = await User.findOne({ email }).select('+verifyTokenHash');
  assert.equal(saved.name, 'Asha Patil'); assert.ok(saved.password.startsWith('$2')); assert.notEqual(saved.verifyTokenHash, linkToken(sent[0]));
  const early = await call('/auth/login', { email, password: PASS });
  assert.equal(early.status, 403); assert.equal(early.body.code, 'EMAIL_NOT_VERIFIED');
  const v = await call('/auth/verify-email', { token: linkToken(sent[0]) });
  assert.equal(v.status, 200); assert.equal(v.body.data, undefined); // confirming does not log in
  assert.equal((await call('/auth/verify-email', { token: linkToken(sent[0]) })).status, 400); // one use only
  assert.equal((await User.findOne({ email }).select('+verifyTokenHash')).verifyTokenHash, undefined);
  const l = await call('/auth/login', { email, password: PASS });
  assert.equal(l.status, 200); assert.equal(l.body.data.user.role, 'user'); assert.ok(!JSON.stringify(l.body).includes('$2'));
  const me = await call('/auth/me', null, { token: l.body.data.token, method: 'GET' });
  assert.equal(me.status, 200); assert.ok(!/password|TokenHash/.test(JSON.stringify(me.body)));
});

test('bad input is refused', async () => {
  const good = { name: 'Asha', email: fresh(), password: PASS };
  for (const bad of [{ name: 'A' }, { name: { $gt: '' } }, { email: 'nope' }, { email: { $ne: null } }, { password: 'short' }, { password: 'password123' }, { password: 'x'.repeat(73) }, { password: ['a'] }]) {
    assert.equal((await call('/auth/register', { ...good, ...bad })).status, 400, JSON.stringify(bad));
  }
  assert.equal((await call('/auth/login', { email: { $ne: null }, password: { $ne: null } })).status, 400);
  assert.equal((await call('/auth/verify-email', { token: { $ne: null } })).status, 400);
  assert.equal((await call('/auth/reset-password', { token: { $gt: '' }, password: PASS })).status, 400);
  assert.equal(sent.length, 0);
});

test('nobody can make themselves an admin', async () => {
  const email = fresh();
  await call('/auth/register', { name: 'Asha', email, password: PASS, role: 'admin', isEmailVerified: true });
  const u = await User.findOne({ email }); assert.equal(u.role, 'user'); assert.equal(u.isEmailVerified, false);
});

test('answers do not reveal who has an account', async () => {
  const email = await signUp(); sent.length = 0;
  const a = await call('/auth/register', { name: 'Eve', email, password: 'Another pass 1' });
  const b = await call('/auth/register', { name: 'Eve', email: fresh(), password: 'Another pass 1' });
  assert.deepEqual(a, b); assert.equal(sent[0].subject, 'You already have a STEMSAGE account');
  assert.equal((await call('/auth/login', { email, password: PASS })).status, 200); // password unchanged
  assert.deepEqual(await call('/auth/forgot-password', { email }), await call('/auth/forgot-password', { email: fresh() }));
  assert.deepEqual(await call('/auth/login', { email, password: 'wrong pass' }), await call('/auth/login', { email: fresh(), password: 'wrong pass' }));
});

test('visitor text never reaches an email', async () => {
  await call('/auth/register', { name: 'Win money http://evil.example', email: fresh(), password: PASS });
  assert.ok(!JSON.stringify(sent).includes('evil.example'));
});

test('forgot and reset password; old password, old link and old logins stop working', async () => {
  const email = await signUp();
  const old = (await call('/auth/login', { email, password: PASS })).body.data.token;
  await new Promise((r) => setTimeout(r, 1100)); sent.length = 0;
  await call('/auth/forgot-password', { email }); await wait(1);
  const t = linkToken(sent[0]);
  assert.equal((await call('/auth/reset-password', { token: t, password: 'short' })).status, 400);
  assert.equal((await call('/auth/reset-password', { token: t, password: 'New circuit 7' })).status, 200);
  assert.equal((await call('/auth/reset-password', { token: t, password: 'New circuit 8' })).status, 400);
  assert.equal((await call('/auth/login', { email, password: PASS })).status, 401);
  assert.equal((await call('/auth/me', null, { token: old, method: 'GET' })).status, 401);
  const l = await call('/auth/login', { email, password: 'New circuit 7' }); assert.equal(l.status, 200);
  assert.equal((await call('/auth/me', null, { token: l.body.data.token, method: 'GET' })).status, 200);
});

test('expired links are refused', async () => {
  const email = fresh(); await call('/auth/register', { name: 'Asha', email, password: PASS });
  await User.updateOne({ email }, { verifyTokenExpires: new Date(Date.now() - 1) });
  assert.equal((await call('/auth/verify-email', { token: linkToken(sent[0]) })).status, 400);
  sent.length = 0; await call('/auth/resend-verification', { email });
  assert.equal((await call('/auth/verify-email', { token: linkToken(sent[0]) })).status, 200);
  sent.length = 0; await call('/auth/forgot-password', { email }); await wait(1);
  await User.updateOne({ email }, { resetTokenExpires: new Date(Date.now() - 1) });
  assert.equal((await call('/auth/reset-password', { token: linkToken(sent[0]), password: PASS })).status, 400);
});

test('signing up twice before confirming: only the newest link and password work', async () => {
  const email = fresh();
  await call('/auth/register', { name: 'One', email, password: 'First pass 11' });
  await call('/auth/register', { name: 'Two', email, password: 'Second pass 22' });
  assert.equal((await call('/auth/verify-email', { token: linkToken(sent[0]) })).status, 400);
  assert.equal((await call('/auth/verify-email', { token: linkToken(sent[1]) })).status, 200);
  assert.equal((await call('/auth/login', { email, password: 'First pass 11' })).status, 401);
  assert.equal((await call('/auth/login', { email, password: 'Second pass 22' })).status, 200);
});

test('Google works with a password account, and removes a password nobody confirmed', async () => {
  const email = await signUp();
  google = { sub: `g-${email}`, email, email_verified: true, name: 'Google Name', picture: 'https://x/y.png' };
  assert.equal((await call('/auth/google', { credential: 'x' })).status, 200);
  assert.equal((await User.findOne({ email })).name, 'Asha Patil');
  assert.equal((await call('/auth/login', { email, password: PASS })).status, 200);

  const victim = fresh(); await call('/auth/register', { name: 'Attacker', email: victim, password: 'Attacker pw 1' });
  const link = linkToken(sent.at(-1));
  google = { sub: 'g-victim', email: victim, email_verified: true, name: 'Victim' };
  const g = await call('/auth/google', { credential: 'x' }); assert.equal(g.status, 200);
  assert.equal((await call('/auth/me', null, { token: g.body.data.token, method: 'GET' })).status, 200);
  await call('/auth/verify-email', { token: link });
  assert.equal((await call('/auth/login', { email: victim, password: 'Attacker pw 1' })).status, 401);
});

test('a Google customer can add a password through "forgot password"', async () => {
  const email = fresh(); google = { sub: 'g-new', email, email_verified: true, name: 'New Person' };
  await call('/auth/google', { credential: 'x' });
  assert.equal((await call('/auth/login', { email, password: PASS })).status, 401);
  await call('/auth/forgot-password', { email }); await wait(1);
  await call('/auth/reset-password', { token: linkToken(sent[0]), password: PASS });
  assert.equal((await call('/auth/login', { email, password: PASS })).status, 200);
  assert.equal((await call('/auth/google', { credential: 'x' })).status, 200);
});

test('admin accounts are out of reach from here', async () => {
  const bcrypt = require('bcryptjs');
  const email = 'admin@example.com';
  await User.create({ name: 'Admin', email, password: await bcrypt.hash('Admin pass 99', 10), role: 'admin', authProvider: 'local', isEmailVerified: true });
  assert.equal((await call('/auth/login', { email, password: 'Admin pass 99' })).status, 401);
  await call('/auth/forgot-password', { email }); await call('/auth/resend-verification', { email });
  await new Promise((r) => setTimeout(r, 200)); assert.equal(sent.length, 0);
  await call('/auth/register', { name: 'Eve', email, password: 'Eve password 1' });
  google = { sub: 'g-admin', email, email_verified: true, name: 'Eve' };
  assert.equal((await call('/auth/google', { credential: 'x' })).status, 409);
  assert.equal((await call('/auth/admin/login', { email, password: 'Admin pass 99' })).status, 200); // admin panel still works
});

test('inactive accounts cannot log in', async () => {
  const email = await signUp(); await User.updateOne({ email }, { isActive: false });
  assert.equal((await call('/auth/login', { email, password: PASS })).status, 403);
});

test('guessing is slowed down; a school sharing one address is not blocked', async () => {
  const email = await signUp(); let last;
  for (let i = 0; i < 11; i++) last = await call('/auth/login', { email, password: `wrong ${i}` });
  assert.equal(last.status, 429);
  for (let i = 0; i < 25; i++) assert.equal((await call('/auth/register', { name: 'Student', email: fresh(), password: PASS }, { from: '203.0.113.9' })).status, 200);
  const one = fresh(); for (let i = 0; i < 6; i++) last = await call('/auth/forgot-password', { email: one }); assert.equal(last.status, 429);
});

test('if email is down the visitor is told, and can try again', async () => {
  const email = fresh(); mailDown = true;
  assert.equal((await call('/auth/register', { name: 'Asha', email, password: PASS })).status, 500);
  mailDown = false; assert.equal((await call('/auth/register', { name: 'Asha', email, password: PASS })).status, 200);
  assert.equal((await call('/auth/verify-email', { token: linkToken(sent[0]) })).status, 200);
});

test('the public blog does not show authors\' email addresses', async () => {
  const email = await signUp(); const u = await User.findOne({ email });
  await Blog.create({ title: 'Hi', slug: 'hi', excerpt: 'x', content: 'x', author: u._id, category: 'General', published: true, publishedAt: new Date() });
  for (const p of ['/blogs', '/blogs/hi']) { const r = await call(p, null, { method: 'GET' }); assert.equal(r.status, 200); assert.ok(!JSON.stringify(r.body).includes(email), p); }
});

test('admin panel: list, send links, block and unblock', async () => {
  const { generateToken } = require('../src/utils/jwt');
  const admin = await User.create({ name: 'Admin', email: fresh(), password: 'x'.repeat(60), role: 'admin', isEmailVerified: true });
  const token = generateToken({ userId: admin._id, role: 'admin' });
  const email = await signUp();
  const user = await User.findOne({ email });
  const login = await call('/auth/login', { email, password: PASS });
  const userToken = login.body.data.token;
  const at = (id, rest) => `/admin/users/${id}${rest}`;

  // only an admin gets in
  assert.equal((await call('/admin/users', null, { method: 'GET' })).status, 401);
  assert.equal((await call('/admin/users', null, { method: 'GET', token: userToken })).status, 403);
  assert.equal((await call(at(user._id, '/send-reset'), {}, { token: userToken })).status, 403);
  assert.equal((await call(at(user._id, '/status'), { isActive: false }, { method: 'PATCH', token: userToken })).status, 403);

  // the list has no secrets and no admins
  const list = await call('/admin/users', null, { method: 'GET', token });
  assert.equal(list.status, 200);
  const row = list.body.data.find((u) => u.email === email);
  assert.equal(row.isEmailVerified, true); assert.equal(row.hasPassword, true);
  assert.ok(!list.body.data.some((u) => u.email === admin.email));
  assert.ok(!/"password"|TokenHash|\$2[aby]\$/.test(JSON.stringify(list.body)));

  // reset link: works, goes to the user, and is not shown to the admin
  sent.length = 0;
  const r = await call(at(user._id, '/send-reset'), {}, { token });
  assert.equal(r.status, 200); assert.deepEqual(sent[0].to, [email]);
  const link = linkToken(sent[0]);
  assert.ok(!JSON.stringify(r.body).includes(link));
  assert.equal((await call('/auth/reset-password', { token: link, password: 'Fresh robot 9' })).status, 200);
  assert.equal((await call('/auth/login', { email, password: 'Fresh robot 9' })).status, 200);
  assert.equal((await call(at(user._id, '/send-confirmation'), {}, { token })).status, 400); // already confirmed

  // confirmation link
  const other = fresh();
  await call('/auth/register', { name: 'Ravi', email: other, password: PASS });
  const o = await User.findOne({ email: other });
  assert.equal((await call(at(o._id, '/send-confirmation'), {}, { token })).status, 200);
  assert.equal((await call('/auth/verify-email', { token: linkToken(sent.at(-1)) })).status, 200);

  // block: logged out, cannot log in, no links; then unblock
  const live = (await call('/auth/login', { email: other, password: PASS })).body.data.token;
  assert.equal((await call(at(o._id, '/status'), { isActive: false }, { method: 'PATCH', token })).body.data.isActive, false);
  assert.equal((await call('/auth/me', null, { method: 'GET', token: live })).status, 403);
  assert.equal((await call('/auth/login', { email: other, password: PASS })).status, 403);
  assert.equal((await call(at(o._id, '/send-reset'), {}, { token })).status, 400);
  assert.equal((await call(at(o._id, '/status'), { isActive: 'yes' }, { method: 'PATCH', token })).status, 400);
  await call(at(o._id, '/status'), { isActive: true }, { method: 'PATCH', token });
  assert.equal((await call('/auth/login', { email: other, password: PASS })).status, 200);

  // admins and wrong ids are out of reach; a failed email is reported
  assert.equal((await call(at(admin._id, '/status'), { isActive: false }, { method: 'PATCH', token })).status, 404);
  assert.equal((await call(at('nope', '/send-reset'), {}, { token })).status, 404);
  mailDown = true;
  assert.equal((await call(at(user._id, '/send-reset'), {}, { token })).status, 502);
});

test('a blog post waits for an admin before it is public', async () => {
  const email = await signUp(); const token = (await call('/auth/login', { email, password: PASS })).body.data.token;
  const other = await signUp(); const otherToken = (await call('/auth/login', { email: other, password: PASS })).body.data.token;
  const admin = await User.create({ name: 'Admin', email: fresh(), role: 'admin', isEmailVerified: true, isActive: true });
  const adminToken = require('../src/utils/jwt').generateToken({ userId: admin._id });
  const content = 'We built a small robot car in class and it followed a black line. '.repeat(4);

  assert.equal((await call('/blogs', { title: 'x', content })).status, 401);
  assert.equal((await call('/blogs', { title: 'Short', content: 'Hi' }, { token })).status, 400);
  assert.equal((await call('/blogs', { title: { a: 1 }, content }, { token })).status, 400);
  // asking for "published" does not skip the review, and writers cannot set a cover
  const r = await call('/blogs', { title: 'Our Robot Car', content, category: 'Robotics', published: true, coverImage: 'https://x.test/a.png' }, { token });
  assert.equal(r.status, 201); assert.equal(r.body.data.blog.published, false); assert.equal(r.body.data.blog.coverImage, '');
  const { _id, slug } = r.body.data.blog;
  const list = async () => (await call('/blogs', null, { method: 'GET' })).body.data.some((b) => b.slug === slug);
  assert.equal(await list(), false); assert.equal((await call(`/blogs/${slug}`, null, { method: 'GET' })).status, 404);

  // the writer sees it as waiting; nobody else does
  assert.deepEqual((await call('/blogs/mine', null, { method: 'GET', token })).body.data.map((b) => [b.slug, b.published]), [[slug, false]]);
  assert.equal((await call('/blogs/mine', null, { method: 'GET', token: otherToken })).body.count, 0);
  assert.equal((await call('/blogs/mine', null, { method: 'GET' })).status, 401);

  // only an admin can approve
  assert.equal((await call(`/admin/blogs/${_id}/publish`, { published: true }, { method: 'PATCH', token })).status, 403);
  assert.equal((await call(`/admin/blogs/${_id}/publish`, { published: true }, { method: 'PATCH', token: adminToken })).status, 200);
  assert.equal(await list(), true); assert.equal((await call(`/blogs/${slug}`, null, { method: 'GET' })).status, 200);
  await call(`/admin/blogs/${_id}/publish`, { published: false }, { method: 'PATCH', token: adminToken });
  assert.equal(await list(), false);

  // at most five waiting posts each; a Marathi title still gets an address
  for (let i = 0; i < 5; i++) assert.equal((await call('/blogs', { title: '\u0930\u094b\u092c\u094b\u091f', content }, { token })).status, 201);
  assert.equal((await call('/blogs', { title: 'Sixth', content }, { token })).status, 429);

  assert.equal((await call('/admin/blogs', { title: 'No', content }, { token })).status, 403);
  const own = await call('/admin/blogs', { title: 'From STEMSAGE', content }, { token: adminToken });
  assert.equal(own.status, 201); assert.equal(own.body.data.published, true);
});
