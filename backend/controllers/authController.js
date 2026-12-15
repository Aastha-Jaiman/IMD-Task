const User = require('../models/userModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sendOtpMail, sendApprovalMail } = require('../utils/sendEmail');
const tempUsers = require('../utils/tempStore');
const {
  ALL_ADMIN_PERMISSIONS,
  DEFAULT_USER_PERMISSIONS,
  PERMISSION_KEYS,
  getEffectivePermissions,
} = require('../utils/permissions');

const OTP_EXPIRY_MS = 5 * 60 * 1000;
const RESEND_COOLDOWN_MS = 30 * 1000;

// STEP 1 - Pre-Register (Send OTP only)
exports.preRegister = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !name.trim() || !email || !password) {
      return res.status(400).json({ msg: 'Name, email, and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ msg: 'Password must be at least 6 characters long.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);
    if (!isValidEmail) {
      return res.status(400).json({ msg: 'Invalid email format.' });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ msg: 'An account with this email already exists.' });
    }

    const existingPending = tempUsers.get(normalizedEmail);
    if (existingPending && existingPending.otpExpires > Date.now()) {
      const elapsed = Date.now() - (existingPending.sentAt || 0);
      if (elapsed < RESEND_COOLDOWN_MS) {
        const waitSec = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
        return res.status(429).json({
          msg: `OTP already sent. Please wait ${waitSec}s before requesting again.`,
        });
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = Date.now() + OTP_EXPIRY_MS;

    const sent = await sendOtpMail(normalizedEmail, otp);
    if (!sent) {
      return res.status(400).json({ msg: 'Failed to send OTP email. Check email configuration.' });
    }

    tempUsers.set(normalizedEmail, {
      name: name.trim(),
      password: hashedPassword,
      otp,
      otpExpires,
      sentAt: Date.now(),
    });

    return res.status(200).json({
      msg: 'OTP sent. Please verify your email.',
      email: normalizedEmail,
    });
  } catch (err) {
    console.error('Pre-register error:', err.message);
    return res.status(500).json({ msg: 'Server error during registration.' });
  }
};

// Resend OTP for an active pending registration
exports.resendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ msg: 'Email is required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const userData = tempUsers.get(normalizedEmail);
    if (!userData) {
      return res.status(404).json({ msg: 'No pending registration found. Please fill the form again.' });
    }

    const elapsed = Date.now() - (userData.sentAt || 0);
    if (elapsed < RESEND_COOLDOWN_MS) {
      const waitSec = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
      return res.status(429).json({ msg: `Please wait ${waitSec}s before resending OTP.` });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const sent = await sendOtpMail(normalizedEmail, otp);
    if (!sent) {
      return res.status(400).json({ msg: 'Failed to resend OTP email.' });
    }

    tempUsers.set(normalizedEmail, {
      ...userData,
      otp,
      otpExpires: Date.now() + OTP_EXPIRY_MS,
      sentAt: Date.now(),
    });

    return res.status(200).json({ msg: 'A new OTP has been sent to your email.' });
  } catch (err) {
    console.error('Resend OTP error:', err.message);
    return res.status(500).json({ msg: 'Server error while resending OTP.' });
  }
};

// STEP 2 - Verify OTP and Save User to DB
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ msg: 'Email and OTP are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const userData = tempUsers.get(normalizedEmail);
    if (!userData) {
      return res.status(404).json({ msg: 'No OTP request found for this email.' });
    }

    if (userData.otp !== otp.trim() || userData.otpExpires < Date.now()) {
      return res.status(400).json({ msg: 'Invalid or expired OTP.' });
    }

    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      tempUsers.delete(normalizedEmail);
      return res.status(400).json({ msg: 'User already exists.' });
    }

    const user = await User.create({
      name: userData.name,
      email: normalizedEmail,
      password: userData.password,
      isApproved: false,
      isEmailVerified: true,
      permissions: { ...DEFAULT_USER_PERMISSIONS },
    });

    tempUsers.delete(normalizedEmail);

    return res.status(201).json({
      msg: 'Email verified successfully. Awaiting admin approval.',
      userId: user._id,
    });
  } catch (err) {
    console.error('Verify OTP error:', err.message);
    return res.status(500).json({ msg: 'Server error during OTP verification.' });
  }
};

// Get full authenticated user profile with effective permissions
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password -otp -otpExpires');
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }
    const obj = user.toObject();
    obj.permissions = getEffectivePermissions(user);
    return res.status(200).json({ user: obj });
  } catch (err) {
    console.error('Profile error:', err.message);
    return res.status(500).json({ msg: 'Server error' });
  }
};

exports.approveUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });

    user.isApproved = true;
    await user.save();

    let emailSent = true;
    try {
      await sendApprovalMail(user.email);
    } catch (mailErr) {
      emailSent = false;
      console.error('Approval email failed (user still approved):', mailErr.message);
    }

    return res.json({
      msg: emailSent
        ? 'User approved and notification email sent!'
        : 'User approved (notification email could not be sent).',
    });
  } catch (err) {
    console.error('Approval error:', err);
    return res.status(500).json({ msg: 'Something went wrong while approving user' });
  }
};

exports.getPendingUsers = async (req, res) => {
  try {
    const users = await User.find({ isApproved: false })
      .select('-password -otp -otpExpires')
      .sort({ createdAt: -1 });
    return res.status(200).json(users);
  } catch (error) {
    console.error('Pending users error:', error.message);
    return res.status(500).json({ msg: error.message });
  }
};

exports.getApprovedUsers = async (req, res) => {
  try {
    const users = await User.find({ isApproved: true })
      .select('-password -otp -otpExpires')
      .sort({ createdAt: -1 });

    const enriched = users.map((u) => {
      const obj = u.toObject();
      obj.permissions = getEffectivePermissions(u);
      return obj;
    });

    return res.status(200).json(enriched);
  } catch (err) {
    return res.status(500).json({ msg: 'Error fetching approved users', error: err.message });
  }
};

exports.deletePendingUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });

    if (user.isApproved) {
      return res.status(403).json({ msg: 'Cannot delete: User is already approved' });
    }

    await User.findByIdAndDelete(req.params.id);
    return res.status(200).json({ msg: 'Pending user request deleted successfully' });
  } catch (err) {
    return res.status(500).json({ msg: 'Error deleting user', error: err.message });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ msg: 'Email and password are required' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) return res.status(404).json({ msg: 'User not found' });

    if (!user.isApproved) {
      return res.status(401).json({ msg: 'Account not approved by admin yet' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ msg: 'Invalid credentials' });

    const effectivePermissions = getEffectivePermissions(user);
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: '1d',
    });

    return res.status(200).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        permissions: effectivePermissions,
      },
    });
  } catch (err) {
    return res.status(500).json({ msg: 'Login error', error: err.message });
  }
};

exports.updatePassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ msg: 'Please provide both current and new passwords' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ msg: 'New password must be at least 6 characters long' });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ msg: 'User not found' });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(401).json({ msg: 'Current password is incorrect' });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.status(200).json({ msg: 'Password updated successfully' });
  } catch (err) {
    console.error('Password update error:', err.message);
    return res.status(500).json({ msg: 'Server error', error: err.message });
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!['admin', 'user'].includes(role)) {
      return res.status(400).json({ msg: 'Invalid role specified' });
    }

    if (req.params.id === req.user.id || req.params.id === req.user._id?.toString()) {
      return res.status(400).json({ msg: 'You cannot change your own role' });
    }

    const permissions =
      role === 'admin' ? { ...ALL_ADMIN_PERMISSIONS } : { ...DEFAULT_USER_PERMISSIONS };

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role, permissions },
      { new: true }
    ).select('-password -otp -otpExpires');

    if (!user) return res.status(404).json({ msg: 'User not found' });

    const obj = user.toObject();
    obj.permissions = getEffectivePermissions(user);

    return res.status(200).json({ msg: `User role updated to ${role}`, user: obj });
  } catch (err) {
    return res.status(500).json({ msg: 'Error updating user role', error: err.message });
  }
};

exports.updateUserPermissions = async (req, res) => {
  try {
    const { permissions } = req.body;
    if (!permissions || typeof permissions !== 'object') {
      return res.status(400).json({ msg: 'Permissions object is required' });
    }

    const target = await User.findById(req.params.id).select('-password -otp -otpExpires');
    if (!target) return res.status(404).json({ msg: 'User not found' });

    if (target.role === 'admin') {
      return res.status(400).json({
        msg: 'Admins automatically have all permissions. Change role to User to customize permissions.',
      });
    }

    const updatedPerms = { ...getEffectivePermissions(target) };
    for (const key of PERMISSION_KEYS) {
      if (typeof permissions[key] === 'boolean') {
        updatedPerms[key] = permissions[key];
      }
    }

    target.permissions = updatedPerms;
    await target.save();

    const obj = target.toObject();
    obj.permissions = getEffectivePermissions(target);

    return res.status(200).json({
      msg: 'User permissions updated successfully',
      user: obj,
    });
  } catch (err) {
    return res.status(500).json({ msg: 'Error updating permissions', error: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    if (req.params.id === req.user.id || req.params.id === req.user._id?.toString()) {
      return res.status(400).json({ msg: 'You cannot delete your own account' });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });

    return res.status(200).json({ msg: 'User deleted successfully' });
  } catch (err) {
    return res.status(500).json({ msg: 'Error deleting user', error: err.message });
  }
};
