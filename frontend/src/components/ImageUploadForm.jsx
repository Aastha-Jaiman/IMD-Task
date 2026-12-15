'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useDropzone } from 'react-dropzone';
import { toast } from 'react-toastify';
import {
  UploadCloud,
  Link2,
  X,
  CheckCircle2,
  Images,
  Radio,
} from 'lucide-react';
import { uploadImages } from '@/services/imageService';
import { getPublicConfig } from '@/services/configService';
import { getErrorMessage } from '@/utils/api';
import { getToken, hasPermission } from '@/utils/auth';
import {
  FALLBACK_CATEGORIES,
  getCategoryMeta,
} from '@/utils/weatherMeta';
import CategoryIcon from '@/components/CategoryIcon';

const ImageUploadForm = () => {
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [loadingConfig, setLoadingConfig] = useState(true);

  const [category, setCategory] = useState('');
  const [mode, setMode] = useState('files');
  const [files, setFiles] = useState([]);
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadedSuccess, setUploadedSuccess] = useState(false);
  const [canManageCats, setCanManageCats] = useState(false);

  useEffect(() => {
    setCanManageCats(hasPermission('canManageCategories'));
    getPublicConfig()
      .then((data) => {
        if (data?.categories?.length) setCategories(data.categories);
      })
      .catch(() => {})
      .finally(() => setLoadingConfig(false));
  }, []);

  const [previews, setPreviews] = useState([]);
  useEffect(() => {
    const urls = files.map((file) => ({
      name: file.name,
      size: (file.size / 1024 / 1024).toFixed(2),
      url: URL.createObjectURL(file),
    }));
    setPreviews(urls);
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u.url));
    };
  }, [files]);

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    if (rejectedFiles?.length > 0) {
      toast.error('Some files were rejected. Only JPG/PNG up to 5MB allowed.');
    }
    if (acceptedFiles?.length > 0) {
      setFiles((prev) => [...prev, ...acceptedFiles].slice(0, 10));
      setImageUrl('');
      setUploadedSuccess(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/jpeg': ['.jpeg', '.jpg'], 'image/png': ['.png'] },
    maxSize: 5 * 1024 * 1024,
    maxFiles: 10,
  });

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!category) return toast.error('Please select a weather category');
    if (mode === 'files' && files.length === 0) {
      return toast.error('Please add at least one image file');
    }
    if (mode === 'url' && !imageUrl.trim()) {
      return toast.error('Please enter a valid image URL');
    }

    const formData = new FormData();
    formData.append('category', category);

    if (mode === 'files') {
      files.forEach((file) => formData.append('images', file));
    } else {
      formData.append('imageUrl', imageUrl.trim());
    }

    try {
      setUploading(true);
      setProgress(0);
      const token = getToken();
      await uploadImages(formData, token, (evt) => {
        if (evt.total) {
          setProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      });
      toast.success('Image uploaded successfully!');
      setCategory('');
      setFiles([]);
      setImageUrl('');
      setUploadedSuccess(true);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Upload failed. Please try again.'));
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 shadow-xl shadow-slate-900/5 p-5 sm:p-7 space-y-6"
      >
        {/* Step 1: Select Category */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label className="text-sm font-bold text-slate-800 dark:text-slate-100">
              1. Select Category <span className="text-rose-500">*</span>
            </label>
            {canManageCats && (
              <Link
                href="/categories"
                className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline"
              >
                + Manage Categories
              </Link>
            )}
          </div>

          {loadingConfig ? (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 animate-pulse">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="h-16 rounded-2xl bg-slate-200 dark:bg-slate-800"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
              {categories.map((cat) => {
                const meta = getCategoryMeta(cat.slug, categories);
                const selected = category === cat.slug;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => {
                      setCategory(cat.slug);
                      setUploadedSuccess(false);
                    }}
                    className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl border-2 text-xs font-bold transition-all ${
                      selected
                        ? `${meta.activePillClass} border-transparent shadow-md scale-[1.02]`
                        : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 hover:border-sky-400'
                    }`}
                  >
                    <CategoryIcon icon={cat.icon} size={20} />
                    <span className="text-center leading-tight line-clamp-1">
                      {cat.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Step 2: Upload Image(s) or URL */}
        <div className="space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <label className="text-sm font-bold text-slate-800 dark:text-slate-100">
              2. Upload Image(s) <span className="text-rose-500">*</span>
            </label>
            <div className="inline-flex rounded-xl p-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setMode('files')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  mode === 'files'
                    ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <UploadCloud size={14} />
                Upload Files
              </button>
              <button
                type="button"
                onClick={() => setMode('url')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  mode === 'url'
                    ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Link2 size={14} />
                Image URL
              </button>
            </div>
          </div>

          {mode === 'files' ? (
            <div className="space-y-3">
              <div
                {...getRootProps()}
                className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition-all ${
                  isDragActive
                    ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/30'
                    : 'border-slate-300 dark:border-slate-700 hover:border-sky-400 bg-slate-50/60 dark:bg-slate-800/40'
                }`}
              >
                <input {...getInputProps()} />
                <div className="w-11 h-11 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center mx-auto mb-2.5">
                  <UploadCloud size={24} />
                </div>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {isDragActive
                    ? 'Drop images here...'
                    : 'Drag & drop weather images here, or click to browse'}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  JPG, JPEG, PNG • Max 5MB per file • Up to 10 images
                </p>
              </div>

              {previews.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {previews.map((item, idx) => (
                    <div
                      key={`${item.name}-${idx}`}
                      className="group relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800"
                    >
                      <img
                        src={item.url}
                        alt={item.name}
                        className="w-full h-24 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeFile(idx)}
                        aria-label="Remove file"
                        className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/65 text-white hover:bg-rose-600 transition"
                      >
                        <X size={13} />
                      </button>
                      <div className="p-1.5 text-[11px]">
                        <p className="font-semibold truncate text-slate-800 dark:text-slate-200">
                          {item.name}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400">
                          {item.size} MB
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <input
                type="url"
                placeholder="https://example.com/weather-image.jpg"
                value={imageUrl}
                onChange={(e) => {
                  setImageUrl(e.target.value);
                  setFiles([]);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 dark:text-white"
              />
              {imageUrl.trim().startsWith('http') && (
                <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-950/80 p-2 max-h-52 flex items-center justify-center">
                  <img
                    src={imageUrl.trim()}
                    alt="URL preview"
                    className="max-h-48 object-contain rounded-lg"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {uploading && (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-sky-600 dark:text-sky-400">
              <span>Uploading...</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-sky-600 transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={uploading}
          className="w-full py-3.5 px-5 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 shadow-lg shadow-sky-600/25 transition disabled:opacity-60"
        >
          {uploading ? 'Uploading...' : 'Upload Image'}
        </button>
      </form>

      {uploadedSuccess && (
        <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 size={20} className="shrink-0" />
            <p className="text-sm font-semibold">
              Image uploaded! It is now live on the public carousel.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition"
            >
              <Radio size={14} />
              View Live
            </Link>
            <Link
              href="/imagedata"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
            >
              <Images size={14} />
              Gallery
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUploadForm;
