const axios = require('axios');
const Product = require('../models/Product');
const Team = require('../models/Team');
const League = require('../models/League');

// Cache for storing image data temporarily
const imageCache = new Map();
const CACHE_DURATION = 3600000; // 1 hour in milliseconds

const proxyImage = async (req, res) => {
  try {
    const { id, index } = req.params;
    
    // Determine type from the request path
    let type;
    if (req.path.includes('/product/')) {
      type = 'product';
    } else if (req.path.includes('/team/')) {
      type = 'team';
    } else if (req.path.includes('/league/')) {
      type = 'league';
    } else {
      return res.status(400).json({ message: 'Invalid image type' });
    }
    
    let imageUrl = null;
    
    // Fetch the appropriate image URL based on type
    switch (type) {
      case 'product':
        const product = await Product.findById(id);
        if (!product) {
          console.log(`Product not found: ${id}`);
          return res.status(404).json({ message: 'Product not found' });
        }
        
        const imageIndex = parseInt(index) - 1; // Convert to 0-based index
        
        // Ensure images array exists
        if (!product.images || !Array.isArray(product.images) || product.images.length === 0) {
          console.log(`Product ${id} has no images`);
          return res.status(404).json({ message: 'No images found for this product' });
        }
        
        if (imageIndex < 0 || imageIndex >= product.images.length) {
          console.log(`Image index ${imageIndex} out of range for product ${id}`);
          return res.status(404).json({ message: 'Image not found' });
        }
        
        imageUrl = product.images[imageIndex];
        break;
        
      case 'team':
        const team = await Team.findById(id);
        if (!team) {
          console.log(`Team not found: ${id}`);
          return res.status(404).json({ message: 'Team not found' });
        }
        imageUrl = team.image;
        break;
        
      case 'league':
        const league = await League.findById(id);
        if (!league) {
          console.log(`League not found: ${id}`);
          return res.status(404).json({ message: 'League not found' });
        }
        imageUrl = league.image;
        break;
        
      default:
        return res.status(400).json({ message: 'Invalid image type' });
    }
    
    if (!imageUrl) {
      console.log(`No image URL found for ${type} ${id}`);
      return res.status(404).json({ message: 'Image URL not found' });
    }

    console.log(`Fetching image: ${imageUrl}`);
    
    // Check cache first
    const cacheKey = `${type}-${id}-${index}`;
    const cachedImage = imageCache.get(cacheKey);
    
    if (cachedImage && Date.now() - cachedImage.timestamp < CACHE_DURATION) {
      console.log(`Cache HIT for ${cacheKey}`);
      res.set('Content-Type', cachedImage.contentType);
      res.set('Cache-Control', 'public, max-age=3600');
      res.set('X-Cache', 'HIT');
      return res.send(cachedImage.data);
    }
    
    // Fetch image from external URL (Cloudinary or other)
    try {
      const response = await axios.get(imageUrl, {
        responseType: 'arraybuffer',
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
          'Accept-Encoding': 'gzip, deflate, br',
          'Referer': imageUrl.includes('cloudinary') ? 'https://cloudinary.com/' : undefined,
        },
        maxRedirects: 5,
        validateStatus: (status) => status >= 200 && status < 400, // Accept redirects
      });
      
      const contentType = response.headers['content-type'] || 'image/jpeg';
      const imageData = Buffer.from(response.data, 'binary');
      
      console.log(`Successfully fetched image: ${imageUrl.substring(0, 100)}...`);
      
      // Cache the image
      imageCache.set(cacheKey, {
        data: imageData,
        contentType: contentType,
        timestamp: Date.now(),
      });
      
      // Clean up old cache entries (simple LRU-like mechanism)
      if (imageCache.size > 100) {
        const firstKey = imageCache.keys().next().value;
        imageCache.delete(firstKey);
      }
      
      // Send image to client
      res.set('Content-Type', contentType);
      res.set('Cache-Control', 'public, max-age=3600');
      res.set('X-Cache', 'MISS');
      res.send(imageData);
      
    } catch (fetchError) {
      console.error(`Failed to fetch image from ${imageUrl}:`, fetchError.message);
      
      if (fetchError.response) {
        console.error(`Response status: ${fetchError.response.status}`);
        console.error(`Response headers:`, fetchError.response.headers);
        
        // If it's a 403 or 404, return a placeholder image
        if (fetchError.response.status === 403 || fetchError.response.status === 404) {
          return res.redirect(`https://citroen.navigation.com/static/WFS/Shop-CitroenEMEA-Site/-/Shop-CitroenEMEA/en_GB/Product%20Not%20Found.png`);
        }
      }
      
      throw fetchError;
    }
    
  } catch (error) {
    console.error('Image proxy error:', error.message);
    
    // Return a placeholder image instead of error JSON
    return res.redirect(`https://citroen.navigation.com/static/WFS/Shop-CitroenEMEA-Site/-/Shop-CitroenEMEA/en_GB/Product%20Not%20Found.png`);
  }
};

module.exports = { proxyImage };