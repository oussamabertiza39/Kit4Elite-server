const crypto = require('crypto');
const asyncHandler = require('express-async-handler');
const generateToken = require('../utils/generateToken');
const User = require('../models/User');
const sendEmail = require('../utils/email');
const { getPasswordResetTemplate } = require('../utils/emailTemplate');

// @desc    Auth user & get token
// @route   POST /api/users/login
// @access  Public
const authUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (user && (await user.matchPassword(password))) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
      token: generateToken(user._id),
    });
  } else {
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

// @desc    Register a new user
// @route   POST /api/users
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const userExists = await User.findOne({ email });

  if (userExists) {
    res.status(400);
    throw new Error('User already exists');
  }

  const user = await User.create({ name, email, password });

  if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
      token: generateToken(user._id),
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
});

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
    });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

// @desc    Update user profile (Self)
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    // 1. Update basic info
    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;

    // 2. Handle Password Change Security
    if (req.body.password) {
      // Check if current password is provided
      if (!req.body.currentPassword) {
        res.status(400);
        throw new Error('Please enter your current password to set a new one.');
      }

      // Check if current password is correct
      if (await user.matchPassword(req.body.currentPassword)) {
        user.password = req.body.password;
      } else {
        res.status(401);
        throw new Error('Invalid current password');
      }
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      isAdmin: updatedUser.isAdmin,
      token: generateToken(updatedUser._id),
    });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

// @desc    Get all users (Admin)
// @route   GET /api/users
// @access  Private/Admin
const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({});
  res.json(users);
});

// @desc    Delete user (Admin)
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (user) {
    await user.deleteOne();
    res.json({ message: 'User removed' });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

// @desc    Update user details (Admin)
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (user) {
    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    
    // Allow updating isAdmin status if provided
    if (req.body.isAdmin !== undefined) {
        user.isAdmin = req.body.isAdmin;
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      isAdmin: updatedUser.isAdmin,
    });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

// @desc    Forgot Password
// @route   POST /api/users/forgot-password
// @access  Public
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    res.status(404);
    throw new Error('User with this email does not exist');
  }

  // Get Reset Token
  const resetToken = user.getResetPasswordToken();

  // Save user with new token (skip validation for other fields)
  await user.save({ validateBeforeSave: false });

  // Create Reset URL
  // Default to localhost:5173 if env variable not set
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  const resetUrl = `${frontendUrl}/reset-password/${resetToken}`;

  const message = getPasswordResetTemplate(resetUrl);

  try {
    await sendEmail({
      email: user.email,
      subject: 'Kit4Elite - Password Reset',
      html: message,
    });

    res.status(200).json({ success: true, data: 'Email sent' });
  } catch (err) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });

    console.error(err);
    res.status(500);
    throw new Error('Email could not be sent');
  }
});

// @desc    Reset Password
// @route   PUT /api/users/reset-password/:token
// @access  Public
const resetPassword = asyncHandler(async (req, res) => {
  // 1. Hash the incoming token
  const resetPasswordToken = crypto
    .createHash('sha256')
    .update(req.params.token)
    .digest('hex');

  console.log("--- DEBUG RESET PASSWORD ---");
  console.log("1. Token from URL:", req.params.token);
  console.log("2. Generated Hash:", resetPasswordToken);
  console.log("3. Current Server Time:", new Date().toISOString());

  // STEP A: Try to find user by Token ONLY (Ignore expiration for a second)
  const userByToken = await User.findOne({ resetPasswordToken });

  if (!userByToken) {
    console.log("ERROR: No user found with this token hash.");
    res.status(400);
    throw new Error('Invalid token. You may have requested a new link, invalidating this one.');
  }

  // STEP B: Check Expiration
  console.log("4. User Found:", userByToken.email);
  console.log("5. Token Expires At:", new Date(userByToken.resetPasswordExpire).toISOString());

  // Check if current time is greater than expiration time
  if (userByToken.resetPasswordExpire < Date.now()) {
    console.log("ERROR: Token has expired.");
    res.status(400);
    throw new Error('Token has expired. Please request a new one.');
  }

  // STEP C: Success - Update Password
  const user = userByToken; // Valid user

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;

  await user.save();

  console.log("SUCCESS: Password updated.");

  res.status(200).json({
    success: true,
    token: generateToken(user._id),
    data: 'Password reset success'
  });
});

module.exports = { 
    authUser, 
    registerUser, 
    getUserProfile, 
    updateUserProfile,
    updateUser,
    getUsers,
    deleteUser,
    forgotPassword, 
    resetPassword
};