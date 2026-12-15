'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { toast } from 'react-toastify';
import {
  ShieldCheck,
  UserCheck,
  UserX,
  Users,
  Images,
  Clock,
  Search,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import ConfirmModal from '@/components/ConfirmModal';
import {
  getPendingUsers,
  approveUser,
  deletePendingUser,
} from '@/services/adminService';
import { getApprovedUsers } from '@/services/authService';
import { getAllImages } from '@/services/imageService';
import { getErrorMessage } from '@/utils/api';
import { getToken } from '@/utils/auth';

const AdminPage = () => {
  const [pendingUsers, setPendingUsers] = useState([]);
  const [stats, setStats] = useState({ approved: 0, images: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionId, setActionId] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const fetchData = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    try {
      setLoading(true);
      const [pendingRes, approvedRes, imagesRes] = await Promise.all([
        getPendingUsers(token),
        getApprovedUsers(token).catch(() => []),
        getAllImages().catch(() => []),
      ]);

      const pendingList = pendingRes?.users || pendingRes?.data || [];
      setPendingUsers(Array.isArray(pendingList) ? pendingList : []);
      setStats({
        approved: Array.isArray(approvedRes) ? approvedRes.length : 0,
        images: Array.isArray(imagesRes) ? imagesRes.length : 0,
      });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to fetch pending users'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleApprove = async (userId) => {
    const token = getToken();
    try {
      setActionId(userId);
      const res = await approveUser(userId, token);
      toast.success(res?.data?.msg || 'User approved successfully!');
      setPendingUsers((prev) => prev.filter((u) => u._id !== userId));
      setStats((s) => ({ ...s, approved: s.approved + 1 }));
    } catch (err) {
      toast.error(getErrorMessage(err, 'Approval failed'));
    } finally {
      setActionId('');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteId) return;
    const token = getToken();
    try {
      setActionId(confirmDeleteId);
      await deletePendingUser(confirmDeleteId, token);
      toast.success('Pending user request removed');
      setPendingUsers((prev) => prev.filter((u) => u._id !== confirmDeleteId));
      setConfirmDeleteId(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Delete failed'));
    } finally {
      setActionId('');
    }
  };

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return pendingUsers;
    return pendingUsers.filter(
      (u) =>
        (u.name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q)
    );
  }, [pendingUsers, search]);

  return (
    <ProtectedRoute requiredPermission="canApproveUsers">
      <div className="flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden pr-0.5">
      <div className="space-y-6 pb-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <ShieldCheck size={26} />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Admin Approval Center
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Review and authorize newly verified personnel accounts
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={fetchData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition"
            >
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
            <Link
              href="/userdata"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-sky-600 hover:bg-sky-700 text-white transition"
            >
              <Users size={15} />
              User Directory
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 p-4 flex items-center gap-4 shadow-sm">
            <div className="p-3 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Clock size={22} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Pending Requests
              </p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {pendingUsers.length}
              </p>
            </div>
          </div>

          <Link
            href="/userdata"
            className="rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 p-4 flex items-center gap-4 shadow-sm hover:border-sky-400 transition"
          >
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Users size={22} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Approved Users
              </p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {stats.approved}
              </p>
            </div>
          </Link>

          <Link
            href="/imagedata"
            className="rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 p-4 flex items-center gap-4 shadow-sm hover:border-sky-400 transition"
          >
            <div className="p-3 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <Images size={22} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Active Warnings
              </p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {stats.images}
              </p>
            </div>
          </Link>
        </div>

        {/* Search */}
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            placeholder="Filter pending requests by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl text-sm bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 dark:text-white"
          />
        </div>

        {/* Pending Users List */}
        {loading ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
              />
            ))}
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="rounded-3xl bg-white/85 dark:bg-slate-900/85 border border-slate-200 dark:border-slate-800 p-12 text-center space-y-2">
            <CheckCircle2
              size={36}
              className="mx-auto text-emerald-500 opacity-80"
            />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              All Caught Up!
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              There are no pending registration requests matching your filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredUsers.map((user) => (
              <div
                key={user._id}
                className="rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-sm flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center font-bold text-base shrink-0">
                    {(user.name?.[0] || 'U').toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-slate-900 dark:text-white truncate">
                        {user.name}
                      </h3>
                      {user.isEmailVerified && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                          OTP Verified
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate">
                      {user.email}
                    </p>
                    {user.createdAt && (
                      <p className="text-[11px] text-slate-400 mt-1">
                        Requested: {new Date(user.createdAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    disabled={actionId === user._id}
                    onClick={() => handleApprove(user._id)}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition disabled:opacity-60"
                  >
                    <UserCheck size={15} />
                    {actionId === user._id ? 'Working...' : 'Approve'}
                  </button>
                  <button
                    type="button"
                    disabled={actionId === user._id}
                    onClick={() => setConfirmDeleteId(user._id)}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white transition disabled:opacity-60"
                  >
                    <UserX size={15} />
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <ConfirmModal
          open={!!confirmDeleteId}
          title="Reject & Delete Request?"
          description="This pending user registration will be permanently deleted. They will need to re-register if access is required later."
          confirmText="Delete Request"
          loading={!!actionId}
          onConfirm={handleConfirmDelete}
          onCancel={() => setConfirmDeleteId(null)}
        />
      </div>
      </div>
    </ProtectedRoute>
  );
};

export default AdminPage;
