const express = require('express');
const router = express.Router();
const { proxyImage } = require('../middleware/imageProxy');

// Product images: /product/:id/image/:index
router.get('/product/:id/image/:index', proxyImage);

// Team images: /team/:id/image
router.get('/team/:id/image', (req, res, next) => {
  req.params.index = '1'; // Default to image 1 for teams
  req.params.type = 'team';
  proxyImage(req, res, next);
});

// League images: /league/:id/image
router.get('/league/:id/image', (req, res, next) => {
  req.params.index = '1'; // Default to image 1 for leagues
  req.params.type = 'league';
  proxyImage(req, res, next);
});

module.exports = router;