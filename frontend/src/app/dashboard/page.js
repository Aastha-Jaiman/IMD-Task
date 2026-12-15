'use client';
import ImageUploadForm from '@/components/ImageUploadForm';
import ProtectedRoute from '@/components/ProtectedRoute';
import { UploadCloud } from 'lucide-react';

export default function DashboardPage() {
  return (
    <ProtectedRoute requiredPermission="canUpload">
      <div className="flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden pr-0.5">
        <div className="max-w-3xl mx-auto space-y-5 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <UploadCloud size={26} />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Weather Upload Studio
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Publish radar snapshots, satellite feeds, or weather warnings to the live portal
              </p>
            </div>
          </div>
          <ImageUploadForm />
        </div>
      </div>
    </ProtectedRoute>
  );
}
