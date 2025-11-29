const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const {
  uploadProductImage,
  uploadTeamImage,
  uploadLeagueImage,
  cloudinary,
} = require('../config/cloudinary');

// Upload single product image
router.post(
  '/product',
  protect,
  admin,
  uploadProductImage.single('image'),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    res.json({
      message: 'Image uploaded successfully',
      url: req.file.path,
      publicId: req.file.filename,
    });
  }
);

// Upload multiple product images (up to 5)
router.post(
  '/product/multiple',
  protect,
  admin,
  uploadProductImage.array('images', 5),
  (req, res) => {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No files uploaded' });
    }
    
    const uploadedImages = req.files.map(file => ({
      url: file.path,
      publicId: file.filename,
    }));

    res.json({
      message: `${req.files.length} images uploaded successfully`,
      images: uploadedImages,
    });
  }
);

// Upload team image
router.post(
  '/team',
  protect,
  admin,
  uploadTeamImage.single('image'),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    res.json({
      message: 'Team image uploaded successfully',
      url: req.file.path,
      publicId: req.file.filename,
    });
  }
);

// Upload league image
router.post(
  '/league',
  protect,
  admin,
  uploadLeagueImage.single('image'),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    res.json({
      message: 'League image uploaded successfully',
      url: req.file.path,
      publicId: req.file.filename,
    });
  }
);

// Delete image from Cloudinary
router.delete('/delete', protect, admin, async (req, res) => {
  try {
    const { publicId } = req.body;
    
    if (!publicId) {
      return res.status(400).json({ message: 'Public ID is required' });
    }

    const result = await cloudinary.uploader.destroy(publicId);
    
    if (result.result === 'ok') {
      res.json({ message: 'Image deleted successfully' });
    } else {
      res.status(400).json({ message: 'Failed to delete image' });
    }
  } catch (error) {
    console.error('Error deleting image:', error);
    res.status(500).json({ message: 'Server error while deleting image' });
  }
});

module.exports = router;