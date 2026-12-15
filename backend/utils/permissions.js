const DEFAULT_USER_PERMISSIONS = {
  canUpload: true,
  canViewGallery: true,
  canDeleteOwnImages: true,
  canDeleteAnyImages: false,
  canManageCategories: false,
  canManageFields: false,
  canApproveUsers: false,
  canManageUsers: false,
};

const ALL_ADMIN_PERMISSIONS = {
  canUpload: true,
  canViewGallery: true,
  canDeleteOwnImages: true,
  canDeleteAnyImages: true,
  canManageCategories: true,
  canManageFields: true,
  canApproveUsers: true,
  canManageUsers: true,
};

const PERMISSION_KEYS = Object.keys(DEFAULT_USER_PERMISSIONS);

function getEffectivePermissions(user) {
  if (!user) return { ...DEFAULT_USER_PERMISSIONS };
  if (user.role === 'admin') return { ...ALL_ADMIN_PERMISSIONS };

  const stored =
    typeof user.permissions?.toObject === 'function'
      ? user.permissions.toObject()
      : user.permissions || {};

  const result = {};
  for (const key of PERMISSION_KEYS) {
    result[key] =
      typeof stored[key] === 'boolean' ? stored[key] : DEFAULT_USER_PERMISSIONS[key];
  }
  return result;
}

module.exports = {
  DEFAULT_USER_PERMISSIONS,
  ALL_ADMIN_PERMISSIONS,
  PERMISSION_KEYS,
  getEffectivePermissions,
};
