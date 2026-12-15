const express = require('express');
const router = express.Router();
const {
  login,
  approveUser,
  verifyOtp,
  preRegister,
  resendOtp,
  updatePassword,
  getApprovedUsers,
  getPendingUsers,
  deleteUser,
  deletePendingUser,
  getProfile,
  updateUserRole,
  updateUserPermissions,
} = require('../controllers/authController');
const { protect, adminOnly, authenticate, requirePermission } = require('../middleware/authMiddleware');

router.post('/pre-register', preRegister);   // Send OTP
router.post('/resend-otp', resendOtp);       // Resend OTP
router.post('/verify-otp', verifyOtp);       // Verify OTP & save user
router.post('/login', login);
router.get('/profile', authenticate, getProfile);

router.get('/users/approved', protect, requirePermission('canManageUsers'), getApprovedUsers);
router.get('/pending-users', protect, requirePermission('canApproveUsers'), getPendingUsers);
router.put('/approve/:id', protect, requirePermission('canApproveUsers'), approveUser);
router.put('/users/:id/role', authenticate, adminOnly, updateUserRole);
router.put('/users/:id/permissions', protect, requirePermission('canManageUsers'), updateUserPermissions);
router.delete('/pending/:id', protect, requirePermission('canApproveUsers'), deletePendingUser);
router.delete('/users/:id', protect, requirePermission('canManageUsers'), deleteUser);

router.put('/update-password', authenticate, updatePassword);

module.exports = router;
