const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const { getEffectivePermissions } = require('../utils/permissions');

exports.protect = async (req, res, next) => {
  let token = req.headers.authorization;

  if (!token || !token.startsWith('Bearer')) {
    return res.status(401).json({ msg: 'Not authorized' });
  }

  try {
    token = token.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      return res.status(401).json({ msg: 'User no longer exists' });
    }
    req.userPermissions = getEffectivePermissions(req.user);
    next();
  } catch (err) {
    res.status(401).json({ msg: 'Invalid token' });
  }
};

exports.isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') next();
  else res.status(403).json({ msg: 'Admin access only' });
};

exports.authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) return res.status(401).json({ msg: 'No token provided' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ msg: 'Invalid token' });
  }
};

exports.adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ msg: 'Access denied: Admins only' });
  }
  next();
};

exports.requirePermission = (permissionKey) => {
  return async (req, res, next) => {
    try {
      let user = req.user;
      if (!user || !user.email) {
        user = await User.findById(req.user?.id).select('-password');
      }
      if (!user) {
        return res.status(401).json({ msg: 'Not authorized' });
      }
      const perms = getEffectivePermissions(user);
      if (user.role === 'admin' || perms[permissionKey] === true) {
        req.userPermissions = perms;
        return next();
      }
      return res.status(403).json({
        msg: `Permission denied: "${permissionKey}" is required`,
      });
    } catch (err) {
      return res.status(500).json({ msg: 'Permission verification failed' });
    }
  };
};
