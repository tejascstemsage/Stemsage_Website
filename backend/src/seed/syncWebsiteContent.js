/* Copies the website's own content into the database, once, so the admin panel
   and the website show the same things. After that the database is the source.
   Nothing is deleted: older sample items are only switched off. */
const mongoose = require('mongoose');
const content = require('./websiteContent.json');
const Product = require('../models/Product');
const Service = require('../models/Service');
const Course = require('../models/Course');
const NewsItem = require('../models/NewsItem');
const GalleryImage = require('../models/GalleryImage');
const Testimonial = require('../models/Testimonial');
const AssociationLogo = require('../models/AssociationLogo');

const DONE = 'website-content-1';
const NO_COURSES = 'no-courses-1';
let ready = false;

const plain = (t = '') => t.toLowerCase().replace(/stemsage/g, '').replace(/&/g, ' and ').replace(/masterclass/g, 'master class').replace(/curriculum$/, '').replace(/[^a-z0-9]+/g, ' ').trim();

/* Updates the item with the same key (or the same title, for items that were
   already there) or adds it. keep: fields an existing item does not lose. */
const put = async (Model, items, keep = []) => {
  const rows = await Model.find();
  for (const item of items) {
    const row = rows.find((r) => r.key === item.key) || rows.find((r) => !r.key && (plain(r.title) === plain(item.title) || (item.slug && r.slug === item.slug)));
    if (!row) {
      await Model.create({ ...item, isActive: true });
      continue;
    }
    const next = { ...item };
    keep.forEach((field) => { if (row[field]) delete next[field]; });
    row.set(next);
    await row.save();
  }
};

const syncWebsiteContent = async () => {
  const marks = mongoose.connection.collection('contentsyncs');
  if (!(await marks.findOne({ _id: DONE }))) {
    await Testimonial.updateMany({ key: { $exists: false } }, { isActive: false });
    await NewsItem.updateMany({ key: { $exists: false }, title: { $in: content.hide.news } }, { isActive: false });
    await GalleryImage.updateMany({ key: { $exists: false }, title: { $in: content.hide.gallery } }, { isActive: false });

    await put(Product, content.products, ['price', 'category']);
    await put(Service, content.services);
    await put(Course, content.courses);
    await put(NewsItem, content.news);
    await put(GalleryImage, content.gallery);
    for (const t of content.testimonials) await Testimonial.updateOne({ key: t.key }, { ...t, isActive: true }, { upsert: true });
    for (const [name, full] of Object.entries(content.associations)) await AssociationLogo.updateOne({ name }, { name: full });

    await marks.updateOne({ _id: DONE }, { $set: { at: new Date() } }, { upsert: true });
    console.log('Website content copied into the database');
  }
  // The website is for schools and institutes; courses will have a site of their own.
  // The course data stays in the database for that.
  if (!(await marks.findOne({ _id: NO_COURSES }))) {
    await Product.updateOne({ key: 'arduino-master-class' }, { isActive: false });
    await Service.updateMany({ link: '/courses' }, { link: '/services#curriculums' });
    await marks.updateOne({ _id: NO_COURSES }, { $set: { at: new Date() } }, { upsert: true });
  }
  ready = true;
};

/* True once the database holds the website content. The website then trusts it,
   also when a list is empty. */
const isContentReady = () => ready;

module.exports = { syncWebsiteContent, isContentReady };
