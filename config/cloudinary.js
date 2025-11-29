const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Create storage for different types of uploads
const createCloudinaryStorage = (folder) => {
  return new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
      folder: folder,
      allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
      transformation: [{ width: 1000, height: 1000, crop: 'limit' }],
    },
  });
};

// Storage for product images
const productStorage = createCloudinaryStorage('kit4elite/products');

// Storage for team images
const teamStorage = createCloudinaryStorage('kit4elite/teams');

// Storage for league images
const leagueStorage = createCloudinaryStorage('kit4elite/leagues');

// Create upload middleware
const uploadProductImage = multer({ 
  storage: productStorage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

const uploadTeamImage = multer({ 
  storage: teamStorage,
  limits: { fileSize: 5 * 1024 * 1024 }
});

const uploadLeagueImage = multer({ 
  storage: leagueStorage,
  limits: { fileSize: 5 * 1024 * 1024 }
});

module.exports = {
  cloudinary,
  uploadProductImage,
  uploadTeamImage,
  uploadLeagueImage,
};