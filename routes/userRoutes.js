const express = require('express');
const router = express.Router();
const { 
    authUser, 
    registerUser, 
    getUserProfile, 
    updateUserProfile,
    updateUser,
    getUsers,
    deleteUser,
    forgotPassword,
    resetPassword
} = require('../controllers/userController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/').post(registerUser).get(protect, admin, getUsers);
router.post('/login', authUser);
router.route('/profile')
    .get(protect, getUserProfile)
    .put(protect, updateUserProfile);
router.route('/:id').delete(protect, admin, deleteUser).put(protect, admin, updateUser);

router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:token', resetPassword);

module.exports = router;