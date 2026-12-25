const express = require('express');
const router = express.Router();
const adminRouter = express.Router();
const Blog = require('../models/Blog');
const { protect, requireAdmin } = require('../middleware/auth.middleware');
const { deleteFromCloudinary } = require('../services/cloudinary.service');

const LIMITS = { title: 120, content: 20000, minContent: 100, waiting: 5 };

// Helper to create a URL-friendly slug (titles in Hindi or Marathi have no Latin letters)
const slugify = (text) => {
  const slug = String(text).toLowerCase().trim().replace(/[\s\W-]+/g, '-').replace(/^-+|-+$/g, '');
  return slug || `post-${Date.now()}`;
};

// First lines for the list, cut between words
const summary = (text) => {
  const flat = text.replace(/\s+/g, ' ').trim();
  return flat.length <= 200 ? flat : `${flat.slice(0, 200).replace(/\s+\S*$/, '')}...`;
};

const text = (value) => (typeof value === 'string' ? value.trim() : '');

const createPost = async (req, published) => {
  const title = text(req.body.title);
  const content = text(req.body.content);
  let slug = slugify(text(req.body.slug) || title);
  if (await Blog.exists({ slug })) slug = `${slug}-${Date.now()}`;

  const blog = await Blog.create({
    title,
    slug,
    excerpt: text(req.body.excerpt) || summary(content),
    content,
    coverImage: req.user.role === 'admin' ? text(req.body.coverImage) : '',
    author: req.user._id,
    category: text(req.body.category) || 'General',
    tags: Array.isArray(req.body.tags) ? req.body.tags.filter((t) => typeof t === 'string') : [],
    published,
    publishedAt: published ? new Date() : null
  });
  return Blog.findById(blog._id).populate('author', 'name profilePicture');
};

const problemWith = ({ title, content }, minContent = 1) => {
  if (!text(title)) return 'Title is required.';
  if (text(title).length > LIMITS.title) return `Keep the title under ${LIMITS.title} characters.`;
  if (!text(content)) return 'Content is required.';
  if (text(content).length < minContent) return 'Write a little more, at least a few sentences.';
  if (text(content).length > LIMITS.content) return 'This post is too long. Please make it shorter.';
  return null;
};

/**
 * @route   GET /api/blogs
 * @desc    Get all published blog posts
 * @access  Public
 */
router.get('/', async (req, res) => {
  try {
    const { category, tag } = req.query;
    const query = { published: true };

    if (category) {
      query.category = category;
    }
    if (tag) {
      query.tags = tag;
    }

    const blogs = await Blog.find(query)
      .populate('author', 'name profilePicture')
      .sort({ publishedAt: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: blogs.length,
      data: blogs
    });
  } catch (error) {
    console.error('Fetch blogs error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error fetching blog posts.'
    });
  }
});

/**
 * @route   GET /api/blogs/mine
 * @desc    The writer's own posts, with their status
 * @access  Authenticated
 */
router.get('/mine', protect, async (req, res) => {
  try {
    const blogs = await Blog.find({ author: req.user._id }).select('title slug published publishedAt createdAt').sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: blogs.length, data: blogs });
  } catch (error) {
    console.error('Fetch own blogs error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error fetching your posts.' });
  }
});

/**
 * @route   GET /api/blogs/:slug
 * @desc    Get a single published blog post by slug
 * @access  Public
 */
router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;

    const blog = await Blog.findOne({ slug: slug.toLowerCase(), published: true })
      .populate('author', 'name profilePicture');

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found.'
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        blog
      }
    });
  } catch (error) {
    console.error('Fetch blog by slug error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error fetching blog post.'
    });
  }
});

/**
 * @route   POST /api/blogs
 * @desc    Send in a blog post. It stays hidden until an admin approves it,
 *          whatever the request says about "published".
 * @access  Authenticated
 */
router.post('/', protect, async (req, res) => {
  try {
    const problem = problemWith(req.body, LIMITS.minContent);
    if (problem) return res.status(400).json({ success: false, message: problem });

    const waiting = await Blog.countDocuments({ author: req.user._id, published: false, publishedAt: null });
    if (waiting >= LIMITS.waiting) {
      return res.status(429).json({ success: false, message: 'You already have 5 posts waiting for review. Please send more after we have read them.' });
    }

    const blog = await createPost(req, false);
    return res.status(201).json({
      success: true,
      message: 'Thank you. We will read your post before it goes on the blog.',
      data: { blog }
    });
  } catch (error) {
    console.error('Create blog error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error creating blog post.'
    });
  }
});

/* ==================== ADMIN ROUTES ==================== */

/**
 * @route   GET /api/admin/blogs
 * @desc    Get all blog posts (published & draft)
 * @access  Admin
 */
adminRouter.get('/', protect, requireAdmin, async (req, res) => {
  try {
    const blogs = await Blog.find()
      .populate('author', 'name profilePicture email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: blogs.length,
      data: blogs
    });
  } catch (error) {
    console.error('Admin fetch blogs error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error fetching blogs.'
    });
  }
});

/**
 * @route   POST /api/admin/blogs
 * @desc    Write a post as STEMSAGE. Published at once unless published is false.
 * @access  Admin
 */
adminRouter.post('/', protect, requireAdmin, async (req, res) => {
  try {
    const problem = problemWith(req.body);
    if (problem) return res.status(400).json({ success: false, message: problem });
    const blog = await createPost(req, req.body.published !== false);
    return res.status(201).json({ success: true, message: 'Blog post saved.', data: blog });
  } catch (error) {
    console.error('Admin create blog error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error creating blog post.' });
  }
});

/**
 * @route   PUT /api/admin/blogs/:id
 * @desc    Update a blog post
 * @access  Admin
 */
adminRouter.put('/:id', protect, requireAdmin, async (req, res) => {
  try {
    const { title, slug, excerpt, content, coverImage, category, tags, published } = req.body;

    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found.'
      });
    }

    if (title !== undefined) blog.title = title.trim();
    if (slug !== undefined) blog.slug = slugify(slug);
    if (excerpt !== undefined) blog.excerpt = excerpt.trim();
    if (content !== undefined) blog.content = content.trim();
    if (coverImage !== undefined) blog.coverImage = coverImage.trim();
    if (category !== undefined) blog.category = category.trim();
    if (tags !== undefined) blog.tags = Array.isArray(tags) ? tags : [];

    if (published !== undefined) {
      blog.published = Boolean(published);
      if (blog.published && !blog.publishedAt) {
        blog.publishedAt = new Date();
      }
    }

    await blog.save();

    const updatedBlog = await Blog.findById(blog._id).populate('author', 'name profilePicture email');

    return res.status(200).json({
      success: true,
      message: 'Blog post updated successfully.',
      data: updatedBlog
    });
  } catch (error) {
    console.error('Admin update blog error:', error.message);
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * @route   PATCH /api/admin/blogs/:id/publish
 * @desc    Toggle or update blog published status
 * @access  Admin
 */
adminRouter.patch('/:id/publish', protect, requireAdmin, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found.'
      });
    }

    const { published } = req.body;
    blog.published = published !== undefined ? Boolean(published) : !blog.published;
    if (blog.published && !blog.publishedAt) {
      blog.publishedAt = new Date();
    }

    await blog.save();

    return res.status(200).json({
      success: true,
      message: `Blog ${blog.published ? 'published' : 'unpublished'} successfully.`,
      data: blog
    });
  } catch (error) {
    console.error('Admin publish blog error:', error.message);
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * @route   DELETE /api/admin/blogs/:id
 * @desc    Delete a blog post
 * @access  Admin
 */
adminRouter.delete('/:id', protect, requireAdmin, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found.'
      });
    }

    if (blog.coverImage) {
      await deleteFromCloudinary(blog.coverImage).catch((err) => {
        console.error('Cloudinary blog cover delete error:', err.message);
      });
    }

    await blog.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Blog post deleted successfully.'
    });
  } catch (error) {
    console.error('Admin delete blog error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error deleting blog post.'
    });
  }
});

module.exports = {
  publicRouter: router,
  adminRouter
};
