'use client';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import {
  Tag,
  Plus,
  Trash2,
  Search,
  RefreshCw,
  Eye,
  EyeOff,
  Check,
  Database,
  Loader2,
} from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import ConfirmModal from '@/components/ConfirmModal';
import CategoryIcon from '@/components/CategoryIcon';
import {
  getAllConfig,
  createCategory,
  updateCategory,
  deleteCategory,
} from '@/services/configService';
import { getErrorMessage } from '@/utils/api';
import { getToken } from '@/utils/auth';
import {
  CATEGORY_COLORS,
  DEFAULT_ICONIFY_ICONS,
  getDefaultColorForIcon,
} from '@/utils/weatherMeta';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [source, setSource] = useState('api');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('mdi:weather-sunny');
  const [iconSearch, setIconSearch] = useState('');
  const [iconifyResults, setIconifyResults] = useState(DEFAULT_ICONIFY_ICONS);
  const [searchingIcons, setSearchingIcons] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const fetchCategories = useCallback(async () => {
    const token = getToken();
    if (!token) return;
    try {
      setLoading(true);
      const data = await getAllConfig(token);
      setCategories(data.categories || []);
      setSource(data.source || 'api');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load categories'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Live search icons from Iconify API when user types
  useEffect(() => {
    const q = iconSearch.trim();
    if (!q) {
      setIconifyResults(DEFAULT_ICONIFY_ICONS);
      setSearchingIcons(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setSearchingIcons(true);
        const res = await fetch(
          `https://api.iconify.design/search?query=${encodeURIComponent(q)}&limit=48`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error('Iconify search failed');
        const data = await res.json();
        if (Array.isArray(data?.icons) && data.icons.length > 0) {
          setIconifyResults(data.icons);
        } else {
          // Filter built-in defaults if Iconify returns empty
          const lower = q.toLowerCase();
          setIconifyResults(
            DEFAULT_ICONIFY_ICONS.filter((ic) => ic.toLowerCase().includes(lower))
          );
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          const lower = q.toLowerCase();
          setIconifyResults(
            DEFAULT_ICONIFY_ICONS.filter((ic) => ic.toLowerCase().includes(lower))
          );
        }
      } finally {
        setSearchingIcons(false);
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [iconSearch]);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast.error('Please enter a category name');

    try {
      setSaving(true);
      const color = getDefaultColorForIcon(selectedIcon);
      const res = await createCategory(
        { name: name.trim(), icon: selectedIcon, color },
        getToken()
      );
      toast.success(`Category "${name.trim()}" added!`);
      setName('');
      setIconSearch('');
      setSource(res.source || 'api');
      await fetchCategories();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to add category'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (cat) => {
    try {
      await updateCategory(cat._id, { isActive: !cat.isActive }, getToken());
      setCategories((prev) =>
        prev.map((c) => (c._id === cat._id ? { ...c, isActive: !c.isActive } : c))
      );
      toast.success(
        `${cat.name} is now ${!cat.isActive ? 'visible' : 'hidden'}`
      );
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update category'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmTarget) return;
    try {
      setSaving(true);
      await deleteCategory(confirmTarget._id, getToken());
      toast.success(`Category "${confirmTarget.name}" removed`);
      setConfirmTarget(null);
      await fetchCategories();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete category'));
    } finally {
      setSaving(false);
    }
  };

  const previewColor =
    CATEGORY_COLORS[getDefaultColorForIcon(selectedIcon)] || CATEGORY_COLORS.sky;

  return (
    <ProtectedRoute requiredPermission="canManageCategories">
      <div className="flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden pr-0.5">
        <div className="space-y-5 pb-4">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
                <Tag size={24} />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  Weather Categories
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  Search any icon directly from Iconify and create weather categories
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                  source === 'api'
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                    : 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30'
                }`}
              >
                <Database size={13} />
                {source === 'api' ? 'Database Synced' : 'Local Fallback Active'}
              </span>
              <button
                type="button"
                onClick={fetchCategories}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition"
              >
                <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: Single Clean Add Category Form with Live Iconify Search */}
            <form
              onSubmit={handleAddCategory}
              className="lg:col-span-5 rounded-3xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 space-y-4 shadow-sm h-fit"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Plus size={18} className="text-sky-600" />
                  Add Category
                </h2>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${previewColor.badgeClass}`}
                >
                  <CategoryIcon icon={selectedIcon} size={15} />
                  {name.trim() || 'Preview'}
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Category Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={40}
                  placeholder="e.g., Heatwave, Heavy Rain, Dense Fog"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 dark:text-white"
                />
              </div>

              {/* Live Iconify Search Picker */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Search Iconify Icons
                  </label>
                  <span className="text-[11px] font-mono text-sky-600 dark:text-sky-400 truncate max-w-[180px]">
                    {selectedIcon}
                  </span>
                </div>

                <div className="relative">
                  <Search
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    placeholder="Type to search Iconify (weather, cyclone, flood, sun, alert)..."
                    value={iconSearch}
                    onChange={(e) => setIconSearch(e.target.value)}
                    className="w-full pl-9 pr-9 py-2 rounded-xl text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 dark:text-white"
                  />
                  {searchingIcons && (
                    <Loader2
                      size={15}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-sky-500 animate-spin"
                    />
                  )}
                </div>

                {iconifyResults.length === 0 && !searchingIcons ? (
                  <p className="text-xs text-slate-500 text-center py-6">
                    No icons found for &quot;{iconSearch}&quot;
                  </p>
                ) : (
                  <div className="grid grid-cols-6 gap-2 max-h-56 overflow-y-auto p-1">
                    {iconifyResults.map((iconId) => {
                      const isSelected = selectedIcon === iconId;
                      return (
                        <button
                          key={iconId}
                          type="button"
                          title={iconId}
                          onClick={() => setSelectedIcon(iconId)}
                          className={`relative flex items-center justify-center p-2.5 rounded-xl border transition ${
                            isSelected
                              ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-400'
                          }`}
                        >
                          <CategoryIcon icon={iconId} size={20} />
                          {isSelected && (
                            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                              <Check size={10} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white shadow-md shadow-sky-600/20 transition disabled:opacity-60"
              >
                {saving ? 'Adding Category...' : 'Add Category'}
              </button>
            </form>

            {/* Right: Existing Categories List */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Available Categories ({categories.length})
                </h2>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-pulse">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="h-20 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                    />
                  ))}
                </div>
              ) : categories.length === 0 ? (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500">
                  No categories yet. Add your first weather category on the left.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {categories.map((cat) => {
                    const style =
                      CATEGORY_COLORS[cat.color || getDefaultColorForIcon(cat.icon)] ||
                      CATEGORY_COLORS.sky;
                    return (
                      <div
                        key={cat._id || cat.slug}
                        className={`rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 p-4 flex items-center justify-between gap-3 shadow-sm ${
                          cat.isActive === false ? 'opacity-55' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`p-2.5 rounded-xl border shrink-0 ${style.badgeClass}`}>
                            <CategoryIcon icon={cat.icon} size={20} />
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-sm text-slate-900 dark:text-white truncate">
                              {cat.name}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate">
                              {cat.isActive === false ? 'Hidden from upload' : 'Active'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleActive(cat)}
                            title={cat.isActive === false ? 'Show category' : 'Hide category'}
                            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-sky-100 dark:hover:bg-sky-900/40 transition"
                          >
                            {cat.isActive === false ? <EyeOff size={15} /> : <Eye size={15} />}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmTarget(cat)}
                            title="Delete category"
                            className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white transition"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <ConfirmModal
            open={!!confirmTarget}
            title="Delete Weather Category?"
            description={`Are you sure you want to remove "${confirmTarget?.name}"? Existing images in this category will stay visible.`}
            confirmText="Delete Category"
            loading={saving}
            onConfirm={handleConfirmDelete}
            onCancel={() => setConfirmTarget(null)}
          />
        </div>
      </div>
    </ProtectedRoute>
  );
}
