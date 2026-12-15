'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'react-toastify';
import {
  UserCircle,
  Mail,
  Shield,
  CheckCircle2,
  Clock,
  KeyRound,
  Eye,
  EyeOff,
  Calendar,
  UploadCloud,
  Images,
} from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { getUserProfile, updatePassword } from '@/services/authService';
import { getErrorMessage } from '@/utils/api';
import { getToken } from '@/utils/auth';

const ProfilePage = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPw, setShowPw] = useState(false);
  const [updatingPw, setUpdatingPw] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      const token = getToken();
      if (!token) return;
      try {
        const res = await getUserProfile(token);
        setUser(res.user || res.data || res);
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to load profile'));
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword.length < 6) {
      return toast.error('New password must be at least 6 characters');
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      return toast.error('New passwords do not match');
    }

    try {
      setUpdatingPw(true);
      const token = getToken();
      await updatePassword(
        {
          currentPassword: pwForm.currentPassword,
          newPassword: pwForm.newPassword,
        },
        token
      );
      toast.success('Password updated successfully!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update password'));
    } finally {
      setUpdatingPw(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden pr-0.5">
      <div className="max-w-4xl mx-auto space-y-6 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
            <UserCircle size={26} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              My Profile & Security
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              View your IMD Jaipur account details and manage your password
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
            <div className="h-64 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800" />
            <div className="h-64 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800" />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Account Details Card */}
            <div className="rounded-3xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 shadow-xl shadow-slate-900/5 p-6 space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center font-extrabold text-2xl shadow-lg shadow-sky-500/25 shrink-0">
                  {(user?.name?.[0] || 'U').toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white truncate">
                    {user?.name || 'User'}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30">
                      <Shield size={12} />
                      {user?.role || 'user'}
                    </span>
                    {user?.isApproved ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                        <CheckCircle2 size={12} />
                        Approved
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                        <Clock size={12} />
                        Pending
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-200/70 dark:border-slate-800/70 text-sm">
                <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                  <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-medium">
                    <Mail size={16} />
                    Email
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white truncate">
                    {user?.email || '—'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                  <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-medium">
                    <CheckCircle2 size={16} />
                    Email Verified
                  </span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {user?.isEmailVerified ? 'Verified' : 'No'}
                  </span>
                </div>

                {user?.createdAt && (
                  <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                    <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-medium">
                      <Calendar size={16} />
                      Member Since
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <Link
                  href="/dashboard"
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white transition"
                >
                  <UploadCloud size={15} />
                  Upload Advisory
                </Link>
                <Link
                  href="/imagedata"
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  <Images size={15} />
                  Media Gallery
                </Link>
              </div>
            </div>

            {/* Update Password Card */}
            <form
              onSubmit={handlePasswordSubmit}
              className="rounded-3xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 shadow-xl shadow-slate-900/5 p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    <KeyRound size={20} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      Change Password
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Keep your account secure with a strong password
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  aria-label="Toggle password visibility"
                  className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>

              <div className="space-y-3 pt-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Current Password
                  </label>
                  <input
                    type={showPw ? 'text' : 'password'}
                    required
                    value={pwForm.currentPassword}
                    onChange={(e) =>
                      setPwForm({ ...pwForm, currentPassword: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    New Password
                  </label>
                  <input
                    type={showPw ? 'text' : 'password'}
                    required
                    placeholder="Minimum 6 characters"
                    value={pwForm.newPassword}
                    onChange={(e) =>
                      setPwForm({ ...pwForm, newPassword: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Confirm New Password
                  </label>
                  <input
                    type={showPw ? 'text' : 'password'}
                    required
                    value={pwForm.confirmPassword}
                    onChange={(e) =>
                      setPwForm({ ...pwForm, confirmPassword: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={updatingPw}
                className="w-full py-3 px-4 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 transition disabled:opacity-60"
              >
                {updatingPw ? 'Updating Password...' : 'Update Password'}
              </button>
            </form>
          </div>
        )}
      </div>
      </div>
    </ProtectedRoute>
  );
};

export default ProfilePage;
