const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const sendEmail = require('../utils/email');
const { getOrderConfirmationTemplate } = require('../utils/emailTemplate');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const addOrderItems = asyncHandler(async (req, res) => {
  const {
    orderItems,
    shippingAddress,
    paymentMethod,
    totalPrice,
  } = req.body;

  if (orderItems && orderItems.length === 0) {
    res.status(400);
    throw new Error('No order items');
  }

  const order = new Order({
    orderItems,
    user: req.user._id,
    shippingAddress,
    paymentMethod,
    totalPrice,
  });

  const createdOrder = await order.save();

  // Send order confirmation email
  try {
    const emailHtml = getOrderConfirmationTemplate(createdOrder, req.user);
    
    await sendEmail({
      email: req.user.email,
      subject: `Kit4Elite - Order Confirmation #${createdOrder._id.toString().slice(-8).toUpperCase()}`,
      html: emailHtml,
    });

    console.log(`Order confirmation email sent to ${req.user.email}`);
  } catch (emailError) {
    console.error('Failed to send order confirmation email:', emailError);
    // Don't fail the order creation if email fails
  }

  res.status(201).json(createdOrder);
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');

  if (order) {
    res.json(order);
  } else {
    res.status(404);
    throw new Error('Order not found');
  }
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  const oldStatus = order.status;
  order.status = req.body.status || order.status;
  
  if (req.body.status === 'Delivered') {
    order.isDelivered = true;
    order.deliveredAt = Date.now();
  }
  
  const updatedOrder = await order.save();

  // Send status update email if status changed
  if (oldStatus !== updatedOrder.status) {
    try {
      const statusMessage = getStatusUpdateMessage(updatedOrder.status);
      
      await sendEmail({
        email: order.user.email,
        subject: `Kit4Elite - Order #${order._id.toString().slice(-8).toUpperCase()} ${updatedOrder.status}`,
        html: getStatusUpdateTemplate(updatedOrder, order.user, statusMessage),
      });

      console.log(`Status update email sent to ${order.user.email}`);
    } catch (emailError) {
      console.error('Failed to send status update email:', emailError);
    }
  }

  res.json(updatedOrder);
});

// Helper function for status messages
const getStatusUpdateMessage = (status) => {
  const messages = {
    'Processing': 'Your order is now being processed and will be shipped soon.',
    'Shipped': 'Great news! Your order has been shipped and is on its way to you.',
    'Delivered': 'Your order has been delivered. We hope you enjoy your purchase!',
    'Cancelled': 'Your order has been cancelled. If you have any questions, please contact us.',
  };
  return messages[status] || 'Your order status has been updated.';
};

// Add this template function to emailTemplate.js
const getStatusUpdateTemplate = (order, user, message) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@400;700&display=swap');
      body { margin: 0; padding: 0; background-color: #000000; font-family: 'Oswald', sans-serif; }
      .container { max-width: 600px; margin: 0 auto; background-color: #0a0a0a; border: 1px solid #333; color: #ffffff; }
      .header { padding: 40px 20px; text-align: center; border-bottom: 1px solid #222; }
      .logo { font-size: 32px; font-weight: 700; letter-spacing: 2px; font-style: italic; color: #ffffff; }
      .content { padding: 40px 30px; text-align: center; }
      .title { font-size: 24px; margin-bottom: 20px; text-transform: uppercase; letter-spacing: 1px; }
      .text { font-family: sans-serif; color: #aaaaaa; line-height: 1.6; margin-bottom: 20px; font-size: 14px; }
      .status-badge { display: inline-block; padding: 12px 24px; background-color: #ffffff; color: #000000; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; font-size: 16px; margin: 20px 0; }
      .footer { padding: 30px; text-align: center; font-size: 12px; color: #555; border-top: 1px solid #222; font-family: sans-serif; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <span class="logo">Kit4Elite</span>
      </div>
      <div class="content">
        <h1 class="title">Order Update</h1>
        <p class="text">Hi ${user.name},</p>
        <div class="status-badge">${order.status}</div>
        <p class="text">${message}</p>
        <p class="text">Order Number: <strong>#${order._id.toString().slice(-8).toUpperCase()}</strong></p>
      </div>
      <div class="footer">
        &copy; ${new Date().getFullYear()} Kit4Elite. All rights reserved.
      </div>
    </div>
  </body>
  </html>
  `;
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id });
  res.json(orders);
});

// @desc    Get all orders (Admin)
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({}).populate('user', 'id name');
  res.json(orders);
});

module.exports = { 
    addOrderItems, 
    getOrderById, 
    updateOrderStatus, 
    getMyOrders, 
    getOrders 
};
