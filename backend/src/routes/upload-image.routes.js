const express = require('express');
const { protect, requireAdmin } = require('../middleware/auth.middleware');
const { uploadSingleImage, uploadSingleVideo } = require('../middleware/upload.middleware');
const { uploadToCloudinary } = require('../services/cloudinary.service');
const router = express.Router();

// Upload single image with multer (field name: 'file', 5MB limit, image filter)
// This is for admin upload forms
router.post(
  '/',
  protect,
  requireAdmin,
  uploadSingleImage,
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded'
        });
      }

      // Upload buffer to Cloudinary
      const result = await uploadToCloudinary(req.file.buffer, 'stemsage');

      return res.status(200).json({
        success: true,
        data: {
          url: result.secure_url,
          publicId: result.public_id
        }
      });
    } catch (error) {
      console.error('Upload image error:', error);
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

/* A video for the testimonials wall. Cloudinary makes a small MP4 that plays on
   every phone, and a still picture for before it plays. */
const videoRouter = express.Router();
videoRouter.post('/', protect, requireAdmin, uploadSingleVideo, async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const result = await uploadToCloudinary(req.file.buffer, 'stemsage/videos', 'video');
    const [start, end] = result.secure_url.split('/upload/');
    const name = end.replace(/\.[^.]+$/, '');
    return res.status(200).json({
      success: true,
      data: {
        url: `${start}/upload/f_mp4,vc_h264,c_limit,w_720,q_auto/${name}.mp4`,
        publicId: result.public_id,
        poster: `${start}/upload/so_1,c_limit,w_720,q_auto/${name}.jpg`
      }
    });
  } catch (error) {
    console.error('Upload video error:', error.message);
    return res.status(500).json({ success: false, message: 'The video could not be uploaded. Please try again.' });
  }
});

router.videoRouter = videoRouter;
module.exports = router;
