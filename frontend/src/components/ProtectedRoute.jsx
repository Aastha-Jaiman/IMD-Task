'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import { getToken, getUserRole, hasPermission } from '@/utils/auth';

export default function ProtectedRoute({
  children,
  requiredRole,
  requiredPermission,
}) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const token = getToken();
    const role = getUserRole();

    if (!token) {
      toast.error('Please login to access this page');
      router.replace('/login');
      return;
    }

    if (requiredRole && role !== requiredRole) {
      toast.error('Access denied: Admin privileges required');
      router.replace('/');
      return;
    }

    if (requiredPermission && !hasPermission(requiredPermission)) {
      toast.error('Access denied: You do not have permission for this section');
      router.replace('/');
      return;
    }

    setAuthorized(true);
  }, [requiredRole, requiredPermission, router]);

  if (!authorized) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-3 py-12">
        <div className="w-10 h-10 border-4 border-sky-500/30 border-t-sky-600 rounded-full animate-spin" />
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          Verifying permissions...
        </p>
      </div>
    );
  }

  return children;
}
