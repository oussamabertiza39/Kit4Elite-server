const asyncHandler = require('express-async-handler');
const League = require('../models/League');
const Team = require('../models/Team');
const Product = require('../models/Product');

// Helper function to generate proxy URL
const getProxyUrl = (type, id, index = null) => {
  const baseUrl = process.env.BACKEND_URL || 'http://localhost:5000';
  if (type === 'product' && index !== null) {
    return `${baseUrl}/api/images/product/${id}/image/${index}`;
  } else if (type === 'team') {
    return `${baseUrl}/api/images/team/${id}/image`;
  } else if (type === 'league') {
    return `${baseUrl}/api/images/league/${id}/image`;
  }
  return null;
};

// Check if request is from admin
const isAdminRequest = (req) => {
  return req.user && req.user.isAdmin;
};

// --- LEAGUES ---
const getLeagues = asyncHandler(async (req, res) => {
  const leagues = await League.find({});
  
  // If admin, return real URLs, otherwise return proxy URLs
  if (isAdminRequest(req)) {
    res.json(leagues);
  } else {
    const leaguesWithProxy = leagues.map(league => {
      const leagueObj = league.toObject();
      return {
        ...leagueObj,
        image: getProxyUrl('league', league._id),
      };
    });
    res.json(leaguesWithProxy);
  }
});

const createLeague = asyncHandler(async (req, res) => {
  const league = new League(req.body);
  const createdLeague = await league.save();
  
  // Always return real URL for create operations (admin only)
  res.status(201).json(createdLeague);
});

const deleteLeague = asyncHandler(async (req, res) => {
  const league = await League.findById(req.params.id);
  if (league) {
    await league.deleteOne();
    res.json({ message: 'League removed' });
  } else {
    res.status(404);
    throw new Error('League not found');
  }
});

// Update League
const updateLeague = asyncHandler(async (req, res) => {
  const { name, image } = req.body;
  
  const league = await League.findById(req.params.id);
  
  if (league) {
    league.name = name || league.name;
    league.image = image || league.image;
    
    const updatedLeague = await league.save();
    res.json(updatedLeague);
  } else {
    res.status(404);
    throw new Error('League not found');
  }
});


// --- TEAMS ---
const getTeams = asyncHandler(async (req, res) => {
  const teams = await Team.find({}).populate('league');
  
  // If admin, return real URLs, otherwise return proxy URLs
  if (isAdminRequest(req)) {
    res.json(teams);
  } else {
    const teamsWithProxy = teams.map(team => {
      const teamObj = team.toObject();
      return {
        ...teamObj,
        image: getProxyUrl('team', team._id),
      };
    });
    res.json(teamsWithProxy);
  }
});

const createTeam = asyncHandler(async (req, res) => {
  const team = new Team(req.body);
  const createdTeam = await team.save();
  
  // Always return real URL for create operations (admin only)
  res.status(201).json(createdTeam);
});

const deleteTeam = asyncHandler(async (req, res) => {
  const team = await Team.findById(req.params.id);
  if (team) {
    await team.deleteOne();
    res.json({ message: 'Team removed' });
  } else {
    res.status(404);
    throw new Error('Team not found');
  }
});

// Update Team
const updateTeam = asyncHandler(async (req, res) => {
  const { name, image, league } = req.body;
  
  const team = await Team.findById(req.params.id);
  
  if (team) {
    team.name = name || team.name;
    team.image = image || team.image;
    team.league = league || team.league;
    
    const updatedTeam = await team.save();
    
    // Populate league before sending response
    await updatedTeam.populate('league');
    
    res.json(updatedTeam);
  } else {
    res.status(404);
    throw new Error('Team not found');
  }
});

// --- PRODUCTS ---
const getProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({}).populate({
    path: 'team',
    populate: { path: 'league' }
  });
  
  // If admin, return real URLs, otherwise return proxy URLs
  if (isAdminRequest(req)) {
    // For admin, ensure images is always an array
    const productsForAdmin = products.map(product => {
      const productObj = product.toObject();
      
      // Ensure images is always an array
      if (!productObj.images || !Array.isArray(productObj.images)) {
        productObj.images = productObj.image ? [productObj.image] : [];
      }
      
      return productObj;
    });
    res.json(productsForAdmin);
  } else {
    // For regular users, return proxy URLs
    const productsWithProxy = products.map(product => {
      const productObj = product.toObject();
      
      // Ensure images is always an array
      let imagesArray = [];
      if (productObj.images && Array.isArray(productObj.images)) {
        imagesArray = productObj.images;
      } else if (productObj.image) {
        imagesArray = [productObj.image];
      }
      
      // Generate proxy URLs for all images
      const proxyImages = imagesArray.map((img, index) => 
        getProxyUrl('product', product._id, index + 1)
      );
      
      return {
        ...productObj,
        images: proxyImages,
        image: proxyImages[0] || null,
      };
    });
    res.json(productsWithProxy);
  }
});

const createProduct = asyncHandler(async (req, res) => {
  // Ensure images is an array in the DB
  if (req.body.image && (!req.body.images || req.body.images.length === 0)) {
    req.body.images = [req.body.image];
  } else if (!req.body.images || !Array.isArray(req.body.images)) {
    req.body.images = [];
  }
  
  // Create product
  const product = new Product(req.body);
  const createdProduct = await product.save();
  
  // Always return real URLs for create operations (admin only)
  res.status(201).json(createdProduct);
});

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (product) {
    await product.deleteOne();
    res.json({ message: 'Product removed' });
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

const updateProduct = asyncHandler(async (req, res) => {
  const {
    name,
    price,
    description,
    images,
    image,
    team,
    category,
    type,
    countInStock,
  } = req.body;

  const product = await Product.findById(req.params.id);

  if (product) {
    product.name = name || product.name;
    product.price = price || product.price;
    product.description = description || product.description;
    
    // Handle images update: Logic to ensure array structure
    if (images && Array.isArray(images)) {
      product.images = images;
    } else if (image) {
      product.images = [image];
    }
    
    product.team = team || product.team;
    product.category = category || product.category;
    product.type = type || product.type;
    product.countInStock = countInStock !== undefined ? countInStock : product.countInStock;

    const updatedProduct = await product.save();
    
    // Always return real URLs for update operations (admin only)
    res.json(updatedProduct);
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

module.exports = { 
  getLeagues, createLeague, deleteLeague, updateLeague,
  getTeams, createTeam, deleteTeam, updateTeam,
  getProducts, createProduct, deleteProduct, updateProduct 
};