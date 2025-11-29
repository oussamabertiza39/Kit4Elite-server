const express = require('express');
const router = express.Router();
const { 
    addOrderItems, 
    getMyOrders, 
    getOrders, 
    getOrderById, 
    updateOrderStatus 
} = require('../controllers/orderController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/').post(protect, addOrderItems).get(protect, admin, getOrders);
router.route('/myorders').get(protect, getMyOrders);

// Route for single order details
router.route('/:id').get(protect, getOrderById);

// Route for admin to change status
router.route('/:id/status').put(protect, admin, updateOrderStatus);

module.exports = router;