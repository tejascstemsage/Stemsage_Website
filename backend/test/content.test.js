/* The one-time copy of the website content, and editing it from the admin. */
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

process.env.JWT_SECRET = 'test-secret';
process.env.RESEND_API_KEY = 're_test';
const base0 = process.env.CONTENT_MONGO_URI || 'mongodb://127.0.0.1:27017/stemsage_content_test';
if (!/_test(\?|$)/.test(base0)) throw new Error('Refusing to run: the database name must end in _test');
const gone = [];
const cPath = require.resolve('../src/services/cloudinary.service');
require.cache[cPath] = { id: cPath, filename: cPath, loaded: true, exports: { uploadToCloudinary: async (b, f, type) => ({ secure_url: `https://res.cloudinary.com/x/${type}/upload/v1/${f}/abc.mov`, public_id: `${f}/abc` }), deleteFromCloudinary: async (u) => { if (u.includes('res.cloudinary.com')) gone.push(u); }, deleteByPublicId: async (id, type = 'image') => gone.push(`${type}:${id}`) } };

const app = require('../app');
const { syncWebsiteContent } = require('../src/seed/syncWebsiteContent');
const [Product, Service, Course, NewsItem, GalleryImage, Testimonial, AssociationLogo, User] = ['Product', 'Service', 'Course', 'NewsItem', 'GalleryImage', 'Testimonial', 'AssociationLogo', 'User'].map((m) => require(`../src/models/${m}`));
let server; let base; let token;
const call = async (path, body, method = 'POST') => {
  const r = await fetch(`${base}/api${path}`, { method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, ...(body && { body: JSON.stringify(body) }) });
  return { status: r.status, body: await r.json() };
};
const list = async (type) => (await call(`/${type}`, null, 'GET')).body;

before(async () => {
  await mongoose.connect(base0); await mongoose.connection.dropDatabase(); await Product.init();
  server = app.listen(0); base = `http://127.0.0.1:${server.address().port}`;
  const admin = await User.create({ name: 'Admin', email: 'a@example.com', role: 'admin', isActive: true });
  token = require('../src/utils/jwt').generateToken({ userId: admin._id });
  // what the live database holds today
  await Product.create([{ title: 'My STEM Box', slug: 'stem-box-old', price: 3499, category: 'Kits' }, { title: 'STEMSAGE Smart Maker Space', slug: 'msp', price: 0 }, { title: 'STEMSAGE Arduino Masterclass', slug: 'amc' }, { title: 'Yearlong Robotics and Physical AI', slug: 'yr' }]);
  await Service.create({ title: 'Smart educational kits', description: 'old', image: 'https://res.cloudinary.com/x/image/upload/v1/old.png' });
  await Course.create({ title: 'Robotics Fundamentals', category: 'Robotics', description: 'd' });
  await NewsItem.create([{ title: 'STEMSAGE sets up state-of-the-art Robotics Lab at DPS Jaipur' }, { title: 'A real story from the admin' }]);
  await GalleryImage.create({ title: 'STEM Workshop Presentation', image: 'x' });
  await Testimonial.create({ name: 'Old', role: 'CM', quote: 'q' });
  await AssociationLogo.create([{ name: 'CP', src: 'x' }, { name: 'Mentor Prep', src: 'x' }]);
});
after(async () => { server.close(); await mongoose.connection.dropDatabase(); await mongoose.disconnect(); });

test('the website content is copied once, without losing or doubling anything', async () => {
  assert.equal((await list('products')).managed, false);
  await syncWebsiteContent();
  const products = await list('products');
  assert.equal(products.managed, true);
  assert.deepEqual(products.data.map((p) => p.title), ['My STEM Box', 'My Innovation Box', 'Smart Mont Lab', 'Smart Maker Space', 'Yearlong Robotics & Physical AI Curriculum']);
  // courses are off the website, but nothing is lost
  assert.equal((await Product.findOne({ key: 'arduino-master-class' })).isActive, false);
  assert.ok(!(await list('services')).data.some((s) => s.link === '/courses'));
  assert.equal(products.data[0].price, 3499); // a price set in the admin stays
  assert.equal(products.data[0].slug, 'my-stem-box'); assert.ok(products.data[0].tags.length);
  assert.equal((await list('services')).data.length, 6);
  const courses = (await list('courses')).data; assert.equal(courses.length, 12); assert.equal(courses.filter((c) => c.isShort).length, 11);
  const news = (await list('news')).data.map((n) => n.title); assert.equal(news.length, 7); assert.ok(news.includes('A real story from the admin'));
  assert.equal((await list('gallery')).data.length, 25);
  const wall = (await list('testimonials')).data; assert.equal(wall.length, 10); assert.ok(!wall.some((t) => t.name === 'Old'));
  assert.deepEqual((await list('associations')).data.map((a) => a.name).sort(), ['Mentor Prep', 'Mukeshbhai R. Patel Military School']);
  assert.equal(await Testimonial.countDocuments(), 11); // hidden, not deleted
  assert.equal(gone.length, 0);

  // a second start changes nothing, also after an edit or a delete in the admin
  await Product.updateOne({ key: 'my-stem-box' }, { title: 'STEM Box 2' }); await Service.deleteOne({ key: 'lab' });
  await Product.updateOne({ key: 'arduino-master-class' }, { isActive: true }); // shown again by hand: stays shown
  await syncWebsiteContent();
  assert.equal((await list('products')).data[0].title, 'STEM Box 2'); assert.equal((await list('products')).data.length, 6); assert.equal((await list('services')).data.length, 5);
});

test('edits in the admin reach the website, and replaced files are cleaned up', async () => {
  const p = (await list('products')).data[1];
  const photo = { url: 'https://res.cloudinary.com/x/image/upload/v1/stemsage/new.png', publicId: 'stemsage/new' };
  let r = await call(`/admin/products/${p._id}`, { title: 'New name', price: 5200, images: [photo], features: ['a', 'b'], tags: ['t'] }, 'PUT');
  assert.equal(r.status, 200);
  const now = (await list('products')).data[1];
  assert.deepEqual([now.title, now.price, now.images[0].url, now.features, now.tags], ['New name', 5200, photo.url, ['a', 'b'], ['t']]);
  r = await call(`/admin/products/${p._id}`, { images: [{ url: 'https://stemsage.cc/images/products/my-stem-box.webp' }] }, 'PUT');
  assert.equal(r.status, 200); assert.deepEqual(gone, ['image:stemsage/new']);
  // new items go last, news goes first; saving without touching the photo keeps its file
  const made = await call('/admin/products', { title: 'Seventh', slug: 'seventh', images: [photo] });
  assert.equal((await list('products')).data.at(-1).title, 'Seventh');
  assert.equal((await call('/admin/products', { title: 'Seventh', slug: 'seventh' })).body.message, 'An item with this name already exists. Please use another name.');
  await call(`/admin/products/${made.body.data._id}`, null, 'DELETE');
  const story = await call('/admin/news', { title: 'Newest', image: photo });
  assert.equal((await list('news')).data[0].title, 'Newest');
  await call(`/admin/news/${story.body.data._id}`, { title: 'Newest 2', image: { url: photo.url } }, 'PUT');
  assert.equal((await NewsItem.findById(story.body.data._id)).imagePublicId, 'stemsage/new');
  await call(`/admin/products/${p._id}`, { isActive: false }, 'PUT');
  assert.equal((await list('products')).data.length, 5);

  // a video: uploaded, shown, and removed as a video
  const form = new FormData(); form.append('file', new Blob(['x'], { type: 'video/quicktime' }), 'a.mov');
  const up = await (await fetch(`${base}/api/admin/upload-video`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form })).json();
  assert.match(up.data.url, /upload\/f_mp4.*abc\.mp4$/); assert.match(up.data.poster, /so_1.*abc\.jpg$/);
  const t = await call('/admin/testimonials', { type: 'video', name: 'Teacher', videoSrc: { url: up.data.url, publicId: up.data.publicId }, avatar: { url: up.data.poster } });
  assert.equal(t.status, 201); assert.equal(t.body.data.videoSrc, up.data.url);
  await call(`/admin/testimonials/${t.body.data._id}`, null, 'DELETE');
  assert.ok(gone.includes('video:stemsage/videos/abc'));
  const bad = new FormData(); bad.append('file', new Blob(['x'], { type: 'text/plain' }), 'a.txt');
  assert.equal((await fetch(`${base}/api/admin/upload-video`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: bad })).status, 400);
});
