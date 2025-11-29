const express = require('express');
const router = express.Router();
// Import optionalProtect here
const { protect, admin, optionalProtect } = require('../middleware/authMiddleware'); 
const { 
  getLeagues, createLeague, deleteLeague, updateLeague,
  getTeams, createTeam, deleteTeam, updateTeam,
  getProducts, createProduct, deleteProduct, updateProduct
} = require('../controllers/dataController');

// League Routes
router.route('/leagues')
  .get(optionalProtect, getLeagues) // <--- Add here
  .post(protect, admin, createLeague);

router.route('/leagues/:id')
  .delete(protect, admin, deleteLeague)
  .put(protect, admin, updateLeague);

// Team Routes
router.route('/teams')
  .get(optionalProtect, getTeams) // <--- Add here
  .post(protect, admin, createTeam);

router.route('/teams/:id')
  .delete(protect, admin, deleteTeam)
  .put(protect, admin, updateTeam);

// Product Routes
router.route('/products')
  .get(optionalProtect, getProducts) // <--- Add here
  .post(protect, admin, createProduct);

router.route('/products/:id')
  .delete(protect, admin, deleteProduct)
  .put(protect, admin, updateProduct);

module.exports = router;