'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { toast } from 'react-toastify';
import {
  Images,
  Trash2,
  Search,
  LayoutGrid,
  Table as TableIcon,
  RefreshCw,
  Clock,
  ExternalLink,
  Copy,
  X,
  UploadCloud,
} from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import ConfirmModal from '@/components/ConfirmModal';
import {
  deleteAllImages,
  deleteImageById,
  getAllImages,
} from '@/services/imageService';
import { getPublicConfig } from '@/services/configService';
import { getErrorMessage } from '@/utils/api';
import { getDecodedToken, getToken, getUserRole, hasPermission } from '@/utils/auth';
import {
  FALLBACK_CATEGORIES,
  formatTimeRemaining,
  getCategoryMeta,
} from '@/utils/weatherMeta';
import CategoryIcon from '@/components/CategoryIcon';

export default function DataTable() {
  const [images, setImages] = useState([]);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest');
  const [viewMode, setViewMode] = useState('grid');
  const [previewImg, setPreviewImg] = useState(null);
  const [confirmState, setConfirmState] = useState({
    open: false,
    type: null,
    targetId: null,
  });
  const [deleting, setDeleting] = useState(false);

  const [role, setRole] = useState('');
  const [currentUserId, setCurrentUserId] = useState('');

  useEffect(() => {
    setRole(getUserRole() || '');
    const decoded = getDecodedToken();
    setCurrentUserId(decoded?.id || '');
  }, []);

  const fetchImages = useCallback(async () => {
    try {
      setLoading(true);
      const [data, cfg] = await Promise.all([
        getAllImages(),
        getPublicConfig().catch(() => null),
      ]);
      setImages(Array.isArray(data) ? data : []);
      if (cfg?.categories?.length) setCategories(cfg.categories);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to fetch images'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchImages();
  }, [fetchImages]);

  const canDeleteImage = (img) => {
    if (role === 'admin' || hasPermission('canDeleteAnyImages')) return true;
    if (!hasPermission('canDeleteOwnImages')) return false;
    const ownerId =
      typeof img.uploadedBy === 'object' ? img.uploadedBy?._id : img.uploadedBy;
    return ownerId && currentUserId && ownerId === currentUserId;
  };

  const handleConfirmDelete = async () => {
    const token = getToken();
    if (!token) return toast.error('Session expired. Please login again.');

    try {
      setDeleting(true);
      if (confirmState.type === 'all') {
        await deleteAllImages(token);
        toast.success('All images deleted successfully');
      } else if (confirmState.targetId) {
        await deleteImageById(confirmState.targetId, token);
        toast.success('Image deleted successfully');
      }
      setConfirmState({ open: false, type: null, targetId: null });
      await fetchImages();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Delete failed'));
    } finally {
      setDeleting(false);
    }
  };

  const filteredImages = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = images.filter((img) => {
      const matchesCat =
        categoryFilter === 'all' || img.category === categoryFilter;
      const uploaderStr =
        (img.uploadedBy?.email || '') + ' ' + (img.uploadedBy?.name || '');
      const matchesQuery =
        !q ||
        (img.category || '').toLowerCase().includes(q) ||
        uploaderStr.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });

    return [...list].sort((a, b) => {
      const da = new Date(a.createdAt).getTime();
      const db = new Date(b.createdAt).getTime();
      return sortOrder === 'newest' ? db - da : da - db;
    });
  }, [images, search, categoryFilter, sortOrder]);

  const copyUrl = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Image URL copied to clipboard');
    } catch {
      toast.error('Could not copy URL');
    }
  };

  return (
    <ProtectedRoute requiredPermission="canViewGallery">
      <div className="flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden pr-0.5">
        <div className="space-y-5 pb-4">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
                <Images size={26} />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  Weather Media Gallery
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  {images.length} active image{images.length === 1 ? '' : 's'} • Auto-cleanup after 24 hours
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {hasPermission('canUpload') && (
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-sky-600 hover:bg-sky-700 text-white shadow-sm transition"
                >
                  <UploadCloud size={15} />
                  Upload New
                </Link>
              )}

              {(role === 'admin' || hasPermission('canDeleteAnyImages')) &&
                images.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmState({ open: true, type: 'all', targetId: null })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition"
                  >
                    <Trash2 size={15} />
                    Delete All
                  </button>
                )}
            </div>
          </div>

          {/* Filter & Search Bar */}
          <div className="rounded-2xl bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 p-3.5 sm:p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Search by category or uploader..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>

              <button
                type="button"
                onClick={fetchImages}
                aria-label="Refresh gallery"
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition"
              >
                <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
              </button>

              <div className="hidden md:inline-flex rounded-xl p-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  className={`p-1.5 rounded-lg transition ${
                    viewMode === 'grid'
                      ? 'bg-white dark:bg-slate-900 text-sky-600 shadow-sm'
                      : 'text-slate-500'
                  }`}
                >
                  <LayoutGrid size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  aria-label="Table view"
                  className={`p-1.5 rounded-lg transition ${
                    viewMode === 'table'
                      ? 'bg-white dark:bg-slate-900 text-sky-600 shadow-sm'
                      : 'text-slate-500'
                  }`}
                >
                  <TableIcon size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Content */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-60 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                />
              ))}
            </div>
          ) : filteredImages.length === 0 ? (
            <div className="rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-12 text-center space-y-2">
              <p className="text-base font-bold text-slate-800 dark:text-slate-200">
                No Data Available
              </p>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                No weather images match your filter or none have been uploaded yet.
              </p>
            </div>
          ) : (
            <>
              {/* Grid View */}
              <div
                className={`${
                  viewMode === 'table' ? 'grid md:hidden' : 'grid'
                } grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4`}
              >
                {filteredImages.map((img) => {
                  const cat = getCategoryMeta(img.category, categories);
                  const uploaderText =
                    img.uploadedBy?.name || img.uploadedBy?.email || 'System';

                  return (
                    <div
                      key={img._id}
                      className="group rounded-2xl overflow-hidden bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 shadow-sm hover:shadow-xl transition flex flex-col"
                    >
                      <div
                        onClick={() => setPreviewImg(img)}
                        className="relative h-48 bg-slate-950 cursor-pointer overflow-hidden"
                      >
                        <img
                          src={img.imageUrl}
                          alt={cat.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span
                          className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border backdrop-blur-md bg-white/90 dark:bg-slate-900/90 ${cat.badgeClass}`}
                        >
                          <CategoryIcon icon={cat.icon} size={12} />
                          {cat.name}
                        </span>
                        <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-black/70 text-white backdrop-blur-md">
                          <Clock size={10} />
                          {formatTimeRemaining(img.createdAt)}
                        </span>
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div className="space-y-0.5">
                          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">
                            By: {uploaderText}
                          </p>
                          <p className="text-[11px] text-slate-400 dark:text-slate-500">
                            {new Date(img.createdAt).toLocaleString()}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => copyUrl(img.imageUrl)}
                              title="Copy Image URL"
                              className="p-2 rounded-lg text-slate-500 hover:text-sky-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                            >
                              <Copy size={15} />
                            </button>
                            <a
                              href={img.imageUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open Original"
                              className="p-2 rounded-lg text-slate-500 hover:text-sky-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                            >
                              <ExternalLink size={15} />
                            </a>
                          </div>

                          {canDeleteImage(img) && (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  open: true,
                                  type: 'single',
                                  targetId: img._id,
                                })
                              }
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white transition"
                            >
                              <Trash2 size={13} />
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table View */}
              {viewMode === 'table' && (
                <div className="hidden md:block rounded-2xl overflow-hidden bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-slate-50 dark:bg-slate-800/70 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                        <tr>
                          <th className="p-3.5">#</th>
                          <th className="p-3.5">Preview</th>
                          <th className="p-3.5">Category</th>
                          <th className="p-3.5">Uploaded By</th>
                          <th className="p-3.5">TTL / Created</th>
                          <th className="p-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                        {filteredImages.map((img, index) => {
                          const cat = getCategoryMeta(img.category, categories);
                          return (
                            <tr
                              key={img._id}
                              className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition"
                            >
                              <td className="p-3.5 font-semibold text-slate-500">
                                {index + 1}
                              </td>
                              <td className="p-3.5">
                                <img
                                  src={img.imageUrl}
                                  alt={cat.name}
                                  onClick={() => setPreviewImg(img)}
                                  className="w-24 h-14 object-cover rounded-xl cursor-pointer border border-slate-200 dark:border-slate-700 hover:opacity-85 transition"
                                />
                              </td>
                              <td className="p-3.5">
                                <span
                                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase border ${cat.badgeClass}`}
                                >
                                  <CategoryIcon icon={cat.icon} size={13} />
                                  {cat.name}
                                </span>
                              </td>
                              <td className="p-3.5 text-slate-600 dark:text-slate-300">
                                {img.uploadedBy?.email || img.uploadedBy?.name || '—'}
                              </td>
                              <td className="p-3.5 text-xs text-slate-500 dark:text-slate-400">
                                <p className="font-semibold text-sky-600 dark:text-sky-400">
                                  {formatTimeRemaining(img.createdAt)}
                                </p>
                                <p>{new Date(img.createdAt).toLocaleString()}</p>
                              </td>
                              <td className="p-3.5 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => copyUrl(img.imageUrl)}
                                    className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                                  >
                                    <Copy size={15} />
                                  </button>
                                  {canDeleteImage(img) && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setConfirmState({
                                          open: true,
                                          type: 'single',
                                          targetId: img._id,
                                        })
                                      }
                                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white transition"
                                    >
                                      <Trash2 size={13} />
                                      Delete
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Image Lightbox Modal */}
          {previewImg && (
            <div
              onClick={() => setPreviewImg(null)}
              className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-4xl w-full rounded-3xl bg-slate-900 border border-slate-700 overflow-hidden shadow-2xl"
              >
                <button
                  type="button"
                  onClick={() => setPreviewImg(null)}
                  className="absolute top-3 right-3 z-10 p-2 rounded-full bg-black/60 text-white hover:bg-black"
                >
                  <X size={18} />
                </button>
                <img
                  src={previewImg.imageUrl}
                  alt={previewImg.category}
                  className="w-full max-h-[70vh] object-contain bg-black"
                />
                <div className="p-4 flex flex-wrap items-center justify-between gap-2 text-white text-xs sm:text-sm">
                  <div>
                    <p className="font-bold capitalize">{previewImg.category}</p>
                    <p className="text-slate-400 text-xs">
                      Uploaded by {previewImg.uploadedBy?.email || 'System'} •{' '}
                      {new Date(previewImg.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <a
                    href={previewImg.imageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-xs font-bold"
                  >
                    <ExternalLink size={14} />
                    Open Original
                  </a>
                </div>
              </div>
            </div>
          )}

          <ConfirmModal
            open={confirmState.open}
            title={
              confirmState.type === 'all'
                ? 'Delete All Weather Images?'
                : 'Delete Weather Image?'
            }
            description={
              confirmState.type === 'all'
                ? 'This will permanently remove every active weather image from the database and cloud storage.'
                : 'This image will be permanently removed from the live carousel and cloud storage.'
            }
            confirmText={confirmState.type === 'all' ? 'Delete All' : 'Delete'}
            loading={deleting}
            onConfirm={handleConfirmDelete}
            onCancel={() =>
              setConfirmState({ open: false, type: null, targetId: null })
            }
          />
        </div>
      </div>
    </ProtectedRoute>
  );
}
