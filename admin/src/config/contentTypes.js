import * as z from 'zod';

/* One entry per section of the admin panel. Every field here shows on the website. */

const slugify = (text) => text.toLowerCase().trim().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `item-${Date.now()}`;

// form text <-> lists
const toLines = (list) => (list ?? []).join('\n');
const toCommas = (list) => (list ?? []).join(', ');
const lines = (text) => (text ?? '').split('\n').map((s) => s.trim()).filter(Boolean);
const commas = (text) => (text ?? '').split(',').map((s) => s.trim()).filter(Boolean);
const text = (v) => (v ?? '').trim();
const file = (v) => (typeof v === 'string' ? { url: v } : { url: v.url, publicId: v.publicId });

// checks
const needed = (message) => z.string({ required_error: message, invalid_type_error: message }).trim().min(1, message);
const optional = z.string().nullish();
const hasFile = (v) => Boolean(typeof v === 'string' ? v : v?.url);
const photo = z.any().refine(hasFile, 'Please choose a photo');
const yes = z.boolean().nullish();
const amount = z.preprocess((v) => (v === '' || v === null || Number.isNaN(v) ? undefined : v), z.number().min(0, 'The price cannot be below 0').optional());

const PHOTO = (label = 'Photo') => ({ name: 'image', label, type: 'image', required: true });
const VISIBLE = { name: 'isActive', label: 'Show on the website', type: 'checkbox' };
const rupees = (n) => (n ? `₹${n.toLocaleString('en-IN')}` : '—');

export const contentTypes = {
  products: {
    endpoint: 'products',
    title: 'Products',
    singular: 'Product',
    where: 'Products page, home page slider, Courses page and the menu',
    searchFields: ['title', 'category'],
    photo: (row) => row.images?.[0]?.url,
    columns: [
      { key: 'title', label: 'Name' },
      { key: 'price', label: 'Price', render: (row) => (row.price ? rupees(row.price) : 'Enquire for Price') },
      { key: 'showOnHome', label: 'Home page', render: (row) => (row.showOnHome ? 'Yes' : 'No') },
    ],
    fields: [
      { name: 'title', label: 'Name', required: true },
      { name: 'shortTitle', label: 'Short name for the menu', description: 'Only needed when the name is long' },
      { name: 'price', label: 'Price (₹)', type: 'number', description: 'Leave empty or 0 to show "Enquire for Price". With a price, the button becomes "Buy Now".' },
      { name: 'images', label: 'Photo', type: 'images', required: true, description: 'A wide photo works best. The first photo is the one on the website.' },
      { name: 'features', label: 'Main points, one per line', type: 'textarea', required: true, placeholder: '20+ Hands-On STEM Activities' },
      { name: 'tags', label: 'Topics, separated by commas', placeholder: 'Robotics, IoT, Electronics' },
      { name: 'showOnHome', label: 'Show on the home page and in the menu (the menu holds 6)', type: 'checkbox' },
      { name: 'isCourse', label: 'This is a course: show it on the Courses page too', type: 'checkbox' },
      VISIBLE,
    ],
    schema: z.object({
      title: needed('Please write a name'),
      shortTitle: optional,
      price: amount,
      images: z.array(z.any()).nullish().refine((v) => v?.some(hasFile), 'Please choose a photo'),
      features: needed('Please write at least one point'),
      tags: optional,
      showOnHome: yes,
      isCourse: yes,
      isActive: yes,
    }),
    toForm: (row) => ({ ...row, features: toLines(row.features), tags: toCommas(row.tags) }),
    transform: (data, editing) => ({
      title: text(data.title),
      ...(!editing && { slug: slugify(data.title) }),
      shortTitle: text(data.shortTitle),
      price: data.price || 0,
      images: data.images.filter(hasFile).map(file),
      features: lines(data.features),
      tags: commas(data.tags),
      showOnHome: Boolean(data.showOnHome),
      isCourse: Boolean(data.isCourse),
      isActive: Boolean(data.isActive),
    }),
    defaultValues: { isActive: true, showOnHome: false, isCourse: false, images: [] },
  },

  services: {
    endpoint: 'services',
    title: 'Services',
    singular: 'Service',
    where: 'Services page, home page "What We Provide" (first 6), the demo form and the menu',
    searchFields: ['title'],
    photo: (row) => row.image,
    columns: [
      { key: 'title', label: 'Name' },
      { key: 'summary', label: 'Text', render: (row) => (row.summary || row.description || '').slice(0, 70) },
    ],
    fields: [
      { name: 'title', label: 'Name', required: true },
      { name: 'menuText', label: 'Menu line', description: 'The short line under the name in the menu' },
      { name: 'description', label: 'Text on the home page', type: 'textarea', required: true },
      { name: 'summary', label: 'Text on the Services page', type: 'textarea', description: 'Leave empty to use the home page text' },
      { name: 'includes', label: 'What it includes, one per line', type: 'textarea' },
      PHOTO(),
      { name: 'buttonText', label: 'Button words on the home page', placeholder: 'Explore Programs' },
      { name: 'link', label: 'Page the button opens', placeholder: '/courses', description: 'A page of this website, like /courses or /store. Leave empty to open this service on the Services page.' },
      VISIBLE,
    ],
    schema: z.object({
      title: needed('Please write a name'),
      menuText: optional,
      description: needed('Please write the home page text'),
      summary: optional,
      includes: optional,
      image: photo,
      buttonText: optional,
      link: optional.refine((v) => !v?.trim() || /^\/(?!\/)/.test(v.trim()), 'Start with /, like /courses'),
      isActive: yes,
    }),
    toForm: (row) => ({ ...row, includes: toLines(row.includes) }),
    transform: (data) => ({
      title: text(data.title),
      menuText: text(data.menuText),
      description: text(data.description),
      summary: text(data.summary),
      includes: lines(data.includes),
      image: file(data.image),
      buttonText: text(data.buttonText),
      link: text(data.link),
      isActive: Boolean(data.isActive),
    }),
    defaultValues: { isActive: true },
  },

  courses: {
    endpoint: 'courses',
    title: 'Courses',
    singular: 'Course',
    where: 'Courses page. Short courses are in the menu too. The Main Programs are under Products.',
    searchFields: ['title', 'category', 'level'],
    columns: [
      { key: 'title', label: 'Name' },
      { key: 'isShort', label: 'Type', render: (row) => (row.isShort ? 'Short course' : 'Full course') },
      { key: 'category', label: 'Group' },
      { key: 'price', label: 'Price', render: (row) => (row.price ? `${rupees(row.price)}${row.showPrice ? '' : ' (not shown)'}` : '—') },
    ],
    fields: [
      { name: 'kind', label: 'Type', type: 'select', required: true, options: [{ value: 'full', label: 'Full course (a card with details)' }, { value: 'short', label: 'Short course or workshop (a link in its group)' }] },
      { name: 'title', label: 'Name', required: true },
      { name: 'category', label: 'Group', required: true, placeholder: 'Robotics', description: 'Short courses with the same group are listed together' },
      { name: 'level', label: 'Level', placeholder: 'Beginner', when: (v) => v.kind !== 'short' },
      { name: 'duration', label: 'Duration', placeholder: '20 hours', when: (v) => v.kind !== 'short' },
      { name: 'mode', label: 'How it is taught', placeholder: 'Online', when: (v) => v.kind !== 'short' },
      { name: 'description', label: 'Text', type: 'textarea', when: (v) => v.kind !== 'short' },
      { name: 'price', label: 'Price (₹)', type: 'number', when: (v) => v.kind !== 'short' },
      { name: 'showPrice', label: 'Show the price on the website', type: 'checkbox', when: (v) => v.kind !== 'short' },
      VISIBLE,
    ],
    schema: z.object({
      kind: z.enum(['full', 'short']),
      title: needed('Please write a name'),
      category: needed('Please write a group'),
      level: optional,
      duration: optional,
      mode: optional,
      description: optional,
      price: amount,
      showPrice: yes,
      isActive: yes,
    }),
    toForm: (row) => ({ ...row, kind: row.isShort ? 'short' : 'full' }),
    transform: (data) => ({
      title: text(data.title),
      isShort: data.kind === 'short',
      category: text(data.category),
      level: text(data.level),
      duration: text(data.duration),
      mode: text(data.mode),
      description: text(data.description),
      price: data.price || 0,
      showPrice: Boolean(data.showPrice),
      isActive: Boolean(data.isActive),
    }),
    defaultValues: { isActive: true, kind: 'full' },
  },

  testimonials: {
    endpoint: 'testimonials',
    title: 'Testimonials',
    singular: 'Testimonial',
    where: 'Home page, "In Their Own Words"',
    note: 'Add a person only with their written permission (a parent\'s for a child), and never write a child\'s name.',
    searchFields: ['name', 'role', 'quote'],
    photo: (row) => row.avatar,
    columns: [
      { key: 'type', label: 'Type', render: (row) => ({ text: 'Quote', video: 'Video', photo: 'Photo' })[row.type] },
      { key: 'name', label: 'Name' },
      { key: 'quote', label: 'Words', render: (row) => (row.quote || '').slice(0, 70) },
    ],
    fields: [
      { name: 'type', label: 'Type', required: true, type: 'select', options: [{ value: 'text', label: 'Quote' }, { value: 'video', label: 'Video' }, { value: 'photo', label: 'Photo' }] },
      { name: 'name', label: 'Who is speaking', required: true, placeholder: 'Parent', description: 'For a photo, a short name for your own list' },
      { name: 'role', label: 'Role or school', placeholder: 'Teacher, Shirpur', when: (v) => v.type !== 'photo' },
      { name: 'quote', label: 'Words', type: 'textarea', description: 'A quote: their own words. A photo: one short line about it.', when: (v) => v.type !== 'video' },
      { name: 'videoSrc', label: 'Video (up to 40 MB, an upright video looks best)', type: 'video', required: true, when: (v) => v.type === 'video' },
      { name: 'avatar', label: 'Photo', type: 'image', description: 'For a video, a picture is made for you. Choose another one here if you like.', when: (v) => v.type !== 'text' },
      { name: 'shape', label: 'Size on the wall', type: 'select', required: true, options: [{ value: 'normal', label: 'Normal' }, { value: 'wide', label: 'Wide (two places)' }, { value: 'tall', label: 'Tall (two places)' }], when: (v) => v.type === 'photo' },
      VISIBLE,
    ],
    schema: z.object({
      type: z.enum(['text', 'video', 'photo']),
      name: needed('Please write who this is'),
      role: optional,
      quote: optional,
      videoSrc: z.any(),
      avatar: z.any(),
      shape: z.string().nullish(),
      isActive: yes,
    }).superRefine((v, ctx) => {
      const miss = (path, message) => ctx.addIssue({ code: 'custom', path: [path], message });
      if (v.type !== 'video' && !v.quote?.trim()) miss('quote', 'Please write the words');
      if (v.type === 'video' && !hasFile(v.videoSrc)) miss('videoSrc', 'Please choose a video');
      if (v.type === 'photo' && !hasFile(v.avatar)) miss('avatar', 'Please choose a photo');
    }),
    transform: (data) => ({
      type: data.type,
      name: text(data.name),
      role: data.type === 'photo' ? '' : text(data.role),
      quote: data.type === 'video' ? '' : text(data.quote),
      videoSrc: data.type === 'video' ? file(data.videoSrc) : '',
      avatar: data.type !== 'text' && hasFile(data.avatar) ? file(data.avatar) : '',
      shape: data.type === 'photo' ? data.shape || 'normal' : 'normal',
      isActive: Boolean(data.isActive),
    }),
    defaultValues: { isActive: true, type: 'text', shape: 'normal' },
  },

  news: {
    endpoint: 'news',
    title: 'News',
    singular: 'News Story',
    where: 'News page. The first 3 are on the home page too.',
    searchFields: ['title', 'tag', 'date'],
    photo: (row) => row.image,
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'tag', label: 'Type' },
      { key: 'date', label: 'Date' },
    ],
    fields: [
      { name: 'title', label: 'Title', required: true },
      { name: 'tag', label: 'Type of event', required: true, placeholder: 'Summer Camp' },
      { name: 'date', label: 'Month and year', required: true, placeholder: 'April 2026' },
      PHOTO('Photo (wide photos look best)'),
      { name: 'link', label: 'Link to the full story', placeholder: 'https://', description: 'Leave empty if there is none' },
      VISIBLE,
    ],
    schema: z.object({
      title: needed('Please write a title'),
      tag: needed('Please write the type of event'),
      date: needed('Please write the month and year'),
      image: photo,
      link: optional.refine((v) => !v?.trim() || /^(https?:\/\/|\/(?!\/))/.test(v.trim()), 'Start with https:// or /'),
      isActive: yes,
    }),
    transform: (data) => ({
      title: text(data.title),
      tag: text(data.tag),
      date: text(data.date),
      image: file(data.image),
      link: text(data.link),
      isActive: Boolean(data.isActive),
    }),
    defaultValues: { isActive: true },
  },

  gallery: {
    endpoint: 'gallery',
    title: 'Gallery',
    singular: 'Gallery Photo',
    where: 'Gallery page. Photos with the same event and date are shown together, newest event first.',
    searchFields: ['title', 'event', 'place', 'date'],
    photo: (row) => row.image,
    columns: [
      { key: 'title', label: 'Caption' },
      { key: 'event', label: 'Event' },
      { key: 'date', label: 'Date' },
    ],
    fields: [
      { name: 'title', label: 'Caption (what is in the photo)', required: true },
      { name: 'event', label: 'Event', required: true, placeholder: 'Robotics Summer Camp', description: 'Write it exactly the same for every photo of the event' },
      { name: 'place', label: 'School or place', placeholder: 'R. C. Patel Secondary School, Shirpur' },
      { name: 'date', label: 'Month and year', required: true, placeholder: 'April 2026' },
      { name: 'note', label: 'Extra line about the event', placeholder: 'The camp was in the newspaper.' },
      PHOTO('Photo (at least 1200 pixels wide looks best)'),
      VISIBLE,
    ],
    schema: z.object({
      title: needed('Please write a caption'),
      event: needed('Please write the event'),
      place: optional,
      date: needed('Please write the month and year').regex(/\b20\d\d\b/, 'Write the month and year, like April 2026'),
      note: optional,
      image: photo,
      isActive: yes,
    }),
    transform: (data) => ({
      title: text(data.title),
      event: text(data.event),
      place: text(data.place),
      date: text(data.date),
      note: text(data.note),
      image: file(data.image),
      isActive: Boolean(data.isActive),
    }),
    defaultValues: { isActive: true },
  },

  associations: {
    endpoint: 'associations',
    title: 'Associations',
    singular: 'Partner',
    where: 'Home page, "Our Associations"',
    searchFields: ['name'],
    photo: (row) => row.src,
    columns: [{ key: 'name', label: 'Name' }],
    fields: [
      { name: 'name', label: 'Name', required: true },
      { name: 'src', label: 'Logo', type: 'image', required: true },
      VISIBLE,
    ],
    schema: z.object({ name: needed('Please write a name'), src: photo, isActive: yes }),
    transform: (data) => ({ name: text(data.name), src: file(data.src), isActive: Boolean(data.isActive) }),
    defaultValues: { isActive: true },
  },

  // has its own page (pages/Blogs.jsx); the Dashboard uses the endpoint
  blogs: { endpoint: 'blogs', title: 'Blogs', singular: 'Blog' },

  messages: {
    endpoint: 'contact',
    title: 'Messages',
    singular: 'Message',
    searchFields: ['name', 'email', 'subject'],
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'email', label: 'Email' },
      { key: 'subject', label: 'Subject' },
      { key: 'status', label: 'Status', render: (row) => row.status },
      { key: 'createdAt', label: 'Date', render: (row) => new Date(row.createdAt).toLocaleDateString() },
    ],
    fields: [
      { name: 'status', label: 'Status', type: 'select', options: [
        { value: 'NEW', label: 'New' },
        { value: 'IN_REVIEW', label: 'In Review' },
        { value: 'REPLIED', label: 'Replied' },
        { value: 'ARCHIVED', label: 'Archived' },
      ]},
    ],
    schema: z.object({
      status: z.string().min(1, 'Status is required'),
    }),
    transform: (data) => ({
      status: data.status,
    }),
    defaultValues: {},
    isReadOnly: true,
  },
};

export default contentTypes;
