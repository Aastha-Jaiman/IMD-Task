'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import { clearAuthSession } from '@/utils/auth';

export default function LogoutPage() {
  const router = useRouter();

  useEffect(() => {
    clearAuthSession();
    toast.success('Logged out successfully');
    router.replace('/');
  }, [router]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
      <div className="w-10 h-10 border-4 border-sky-500/30 border-t-sky-600 rounded-full animate-spin" />
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
        Signing out safely...
      </p>
    </div>
  );
}
