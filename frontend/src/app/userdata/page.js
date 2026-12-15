'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { toast } from 'react-toastify';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Users,
  Search,
  Trash2,
  Shield,
  ShieldCheck,
  User as UserIcon,
  RefreshCw,
  KeyRound,
  X,
} from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import ConfirmModal from '@/components/ConfirmModal';
import {
  getApprovedUsers,
  deleteUser,
  updateUserRole,
  updateUserPermissions,
} from '@/services/authService';
import { getErrorMessage } from '@/utils/api';
import {
  DEFAULT_USER_PERMISSIONS,
  PERMISSION_DEFINITIONS,
  getDecodedToken,
  getToken,
  getUserRole,
  hasPermission,
} from '@/utils/auth';

const ApprovedUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [confirmDeleteUser, setConfirmDeleteUser] = useState(null);
  const [permModalUser, setPermModalUser] = useState(null);
  const [draftPerms, setDraftPerms] = useState({});
  const [busyId, setBusyId] = useState('');
  const [currentUserId, setCurrentUserId] = useState('');
  const [isAdminViewer, setIsAdminViewer] = useState(false);

  useEffect(() => {
    const decoded = getDecodedToken();
    setCurrentUserId(decoded?.id || '');
    setIsAdminViewer(getUserRole() === 'admin');
  }, []);

  const fetchUsers = useCallback(async () => {
    const token = getToken();
    if (!token) return;
    try {
      setLoading(true);
      const res = await getApprovedUsers(token);
      const data = res.users || res.data || res.approvedUsers || res || [];
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to fetch approved users'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleToggleRole = async (user) => {
    const token = getToken();
    const nextRole = user.role === 'admin' ? 'user' : 'admin';
    try {
      setBusyId(user._id);
      const res = await updateUserRole(user._id, nextRole, token);
      toast.success(`${user.name} is now ${nextRole.toUpperCase()}`);
      setUsers((prev) =>
        prev.map((u) => (u._id === user._id ? res.user || { ...u, role: nextRole } : u))
      );
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update role'));
    } finally {
      setBusyId('');
    }
  };

  const openPermModal = (user) => {
    setPermModalUser(user);
    setDraftPerms({ ...DEFAULT_USER_PERMISSIONS, ...(user.permissions || {}) });
  };

  const handleSavePermissions = async () => {
    if (!permModalUser) return;
    const token = getToken();
    try {
      setBusyId(permModalUser._id);
      const res = await updateUserPermissions(permModalUser._id, draftPerms, token);
      toast.success(`Permissions updated for ${permModalUser.name}`);
      setUsers((prev) =>
        prev.map((u) =>
          u._id === permModalUser._id ? res.user || { ...u, permissions: draftPerms } : u
        )
      );
      setPermModalUser(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update permissions'));
    } finally {
      setBusyId('');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteUser) return;
    const token = getToken();
    try {
      setBusyId(confirmDeleteUser._id);
      await deleteUser(confirmDeleteUser._id, token);
      toast.success('User deleted successfully');
      setUsers((prev) => prev.filter((u) => u._id !== confirmDeleteUser._id));
      setConfirmDeleteUser(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Delete failed'));
    } finally {
      setBusyId('');
    }
  };

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      const matchesQuery =
        !q ||
        (u.name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q);
      return matchesRole && matchesQuery;
    });
  }, [users, search, roleFilter]);

  return (
    <ProtectedRoute requiredPermission="canManageUsers">
      <div className="flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden pr-0.5">
        <div className="space-y-5 pb-4">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Users size={26} />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  User & Permission Directory
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  Assign granular feature permissions, manage roles, and control access
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={fetchUsers}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition"
              >
                <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
                Refresh
              </button>
              {hasPermission('canApproveUsers') && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-sky-600 hover:bg-sky-700 text-white transition"
                >
                  <ShieldCheck size={15} />
                  Pending Approvals
                </Link>
              )}
            </div>
          </div>

          {/* Search & Role Filters */}
          <div className="rounded-2xl bg-white/85 dark:bg-slate-900/85 border border-slate-200/80 dark:border-slate-800/80 p-3.5 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Search users by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex items-center gap-1.5">
              {['all', 'admin', 'user'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition ${
                    roleFilter === r
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {r === 'all' ? `All (${users.length})` : `${r}s`}
                </button>
              ))}
            </div>
          </div>

          {/* User List */}
          {loading ? (
            <div className="space-y-3 animate-pulse">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-20 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                />
              ))}
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="rounded-3xl bg-white/85 dark:bg-slate-900/85 border border-slate-200 dark:border-slate-800 p-12 text-center">
              <p className="text-base font-bold text-slate-800 dark:text-slate-200">
                No approved users match your filter
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredUsers.map((user) => {
                const isSelf = currentUserId && user._id === currentUserId;
                const isAdmin = user.role === 'admin';
                const enabledCount = isAdmin
                  ? PERMISSION_DEFINITIONS.length
                  : PERMISSION_DEFINITIONS.filter((d) => user.permissions?.[d.key]).length;

                return (
                  <div
                    key={user._id}
                    className="rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-sm flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`w-11 h-11 rounded-xl text-white flex items-center justify-center font-bold text-base shrink-0 ${
                          isAdmin
                            ? 'bg-gradient-to-br from-indigo-500 to-purple-600'
                            : 'bg-gradient-to-br from-sky-500 to-blue-600'
                        }`}
                      >
                        {(user.name?.[0] || 'U').toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-slate-900 dark:text-white truncate">
                            {user.name}
                          </h3>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                              isAdmin
                                ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30'
                                : 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30'
                            }`}
                          >
                            {isAdmin ? <Shield size={10} /> : <UserIcon size={10} />}
                            {user.role}
                          </span>
                          {isSelf && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                              You
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate">
                          {user.email}
                        </p>
                        <p className="text-[11px] text-sky-600 dark:text-sky-400 font-semibold mt-1">
                          {enabledCount} / {PERMISSION_DEFINITIONS.length} permissions active
                        </p>
                      </div>
                    </div>

                    {!isSelf && (
                      <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                        {!isAdmin && (
                          <button
                            type="button"
                            disabled={busyId === user._id}
                            onClick={() => openPermModal(user)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 hover:bg-sky-600 hover:text-white transition"
                          >
                            <KeyRound size={14} />
                            Permissions
                          </button>
                        )}

                        {isAdminViewer && (
                          <button
                            type="button"
                            disabled={busyId === user._id}
                            onClick={() => handleToggleRole(user)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white text-slate-700 dark:text-slate-200 transition disabled:opacity-60"
                          >
                            <Shield size={14} />
                            {isAdmin ? 'Make User' : 'Make Admin'}
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={busyId === user._id}
                          onClick={() => setConfirmDeleteUser(user)}
                          className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white transition disabled:opacity-60"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Granular Permissions Modal */}
        <AnimatePresence>
          {permModalUser && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setPermModalUser(null)}
                className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="relative z-10 w-full max-w-lg max-h-[85dvh] flex flex-col rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
              >
                <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                      Permissions: {permModalUser.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {permModalUser.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPermModalUser(null)}
                    className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="p-5 space-y-2.5 overflow-y-auto">
                  {PERMISSION_DEFINITIONS.map((perm) => {
                    const enabled = !!draftPerms[perm.key];
                    return (
                      <label
                        key={perm.key}
                        className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 cursor-pointer hover:border-sky-400 transition"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 dark:text-white">
                            {perm.label}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {perm.description}
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={enabled}
                          onChange={(e) =>
                            setDraftPerms((prev) => ({
                              ...prev,
                              [perm.key]: e.target.checked,
                            }))
                          }
                          className="w-5 h-5 accent-sky-600 rounded shrink-0"
                        />
                      </label>
                    );
                  })}
                </div>

                <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPermModalUser(null)}
                    className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border border-slate-200 dark:border-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={busyId === permModalUser._id}
                    onClick={handleSavePermissions}
                    className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-sky-600 hover:bg-sky-700 text-white transition disabled:opacity-60"
                  >
                    {busyId === permModalUser._id ? 'Saving...' : 'Save Permissions'}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <ConfirmModal
          open={!!confirmDeleteUser}
          title="Delete Approved User?"
          description={`Are you sure you want to permanently remove "${confirmDeleteUser?.name}" (${confirmDeleteUser?.email})? They will immediately lose portal access.`}
          confirmText="Delete User"
          loading={!!busyId}
          onConfirm={handleConfirmDelete}
          onCancel={() => setConfirmDeleteUser(null)}
        />
      </div>
    </ProtectedRoute>
  );
};

export default ApprovedUsersPage;
