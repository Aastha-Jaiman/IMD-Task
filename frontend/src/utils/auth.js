import { jwtDecode } from 'jwt-decode';

export const AUTH_EVENT = 'imd-auth-change';

export const DEFAULT_USER_PERMISSIONS = {
  canUpload: true,
  canViewGallery: true,
  canDeleteOwnImages: true,
  canDeleteAnyImages: false,
  canManageCategories: false,
  canManageFields: false,
  canApproveUsers: false,
  canManageUsers: false,
};

export const PERMISSION_DEFINITIONS = [
  {
    key: 'canUpload',
    label: 'Upload Advisories',
    description: 'Can publish new weather images and alerts',
  },
  {
    key: 'canViewGallery',
    label: 'View Media Gallery',
    description: 'Can browse the uploaded images repository',
  },
  {
    key: 'canDeleteOwnImages',
    label: 'Delete Own Images',
    description: 'Can remove images uploaded by themselves',
  },
  {
    key: 'canDeleteAnyImages',
    label: 'Delete Any / All Images',
    description: 'Can delete any uploaded weather image or wipe all',
  },
  {
    key: 'canManageCategories',
    label: 'Manage Categories',
    description: 'Can add, hide, and delete weather categories and icons',
  },
  {
    key: 'canApproveUsers',
    label: 'Approve Pending Users',
    description: 'Can approve or reject pending account requests',
  },
  {
    key: 'canManageUsers',
    label: 'Manage User Directory',
    description: 'Can view directory, edit user permissions, and remove users',
  },
];

export const notifyAuthChange = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_EVENT));
  }
};

export const getToken = () => {
  if (typeof window === 'undefined') return null;
  const token = localStorage.getItem('token');
  if (!token || token === 'undefined' || token === 'null') return null;

  try {
    const decoded = jwtDecode(token);
    if (!decoded || typeof decoded !== 'object') return null;
    return token;
  } catch {
    return null;
  }
};

export const getStoredUser = () => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const getDecodedToken = () => {
  const token = getToken();
  if (!token) return null;
  try {
    return jwtDecode(token);
  } catch {
    return null;
  }
};

export const getUserRole = () => {
  if (typeof window === 'undefined') return null;
  const decoded = getDecodedToken();
  if (decoded?.role) return decoded.role;
  const user = getStoredUser();
  if (user?.role) return user.role;
  return localStorage.getItem('role');
};

export const getPermissions = () => {
  const role = getUserRole();
  if (role === 'admin') {
    const all = {};
    for (const def of PERMISSION_DEFINITIONS) all[def.key] = true;
    return all;
  }
  const user = getStoredUser();
  return { ...DEFAULT_USER_PERMISSIONS, ...(user?.permissions || {}) };
};

export const hasPermission = (permissionKey) => {
  if (!permissionKey) return true;
  if (!getToken()) return false;
  const role = getUserRole();
  if (role === 'admin') return true;
  const perms = getPermissions();
  return perms[permissionKey] === true;
};

export const setAuthSession = (token, user) => {
  if (typeof window === 'undefined' || !token) return;
  localStorage.setItem('token', token);
  const role = user?.role || (() => {
    try { return jwtDecode(token)?.role; } catch { return null; }
  })();
  if (role) localStorage.setItem('role', role);
  if (user) localStorage.setItem('user', JSON.stringify(user));
  notifyAuthChange();
};

export const updateStoredUser = (incoming) => {
  if (typeof window === 'undefined' || !incoming) return;
  const existing = getStoredUser() || {};
  const merged = {
    ...existing,
    ...incoming,
    name: incoming.name || existing.name,
    email: incoming.email || existing.email,
    role: incoming.role || existing.role,
    permissions: incoming.permissions || existing.permissions,
  };
  if (merged.role) localStorage.setItem('role', merged.role);
  localStorage.setItem('user', JSON.stringify(merged));
  notifyAuthChange();
};

export const clearAuthSession = () => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('token');
  localStorage.removeItem('role');
  localStorage.removeItem('user');
  notifyAuthChange();
};
