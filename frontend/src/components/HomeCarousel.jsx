'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { RefreshCw, Radio, Upload, Clock } from 'lucide-react';
import CarouselViewer from './CarouselViewer';
import { getAllImages } from '@/services/imageService';
import { getPublicConfig } from '@/services/configService';
import {
  FALLBACK_CATEGORIES,
  getCategoryMeta,
} from '@/utils/weatherMeta';
import CategoryIcon from './CategoryIcon';
import { hasPermission, getToken } from '@/utils/auth';

export default function ClientHomePage() {
  const [images, setImages] = useState([]);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [istTime, setIstTime] = useState('');
  const [canUpload, setCanUpload] = useState(false);

  const fetchData = useCallback(async (isManual = false) => {
    try {
      if (isManual) setRefreshing(true);
      setFetchError(false);
      const [imgData, configData] = await Promise.all([
        getAllImages().catch(() => {
          setFetchError(true);
          return [];
        }),
        getPublicConfig().catch(() => null),
      ]);
      setImages(Array.isArray(imgData) ? imgData : []);
      if (configData?.categories?.length) setCategories(configData.categories);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    setCanUpload(!!getToken() && hasPermission('canUpload'));
    fetchData();
    const autoRefresh = setInterval(() => fetchData(false), 60000);
    return () => clearInterval(autoRefresh);
  }, [fetchData]);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date().toLocaleTimeString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      setIstTime(`${now} IST`);
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const categoryCounts = useMemo(() => {
    const counts = { all: images.length };
    for (const cat of categories) {
      counts[cat.slug] = images.filter((img) => img.category === cat.slug).length;
    }
    return counts;
  }, [images, categories]);

  const filteredImages = useMemo(() => {
    if (selectedCategory === 'all') return images;
    return images.filter((img) => img.category === selectedCategory);
  }, [images, selectedCategory]);

  return (
    <div className="h-full min-h-0 flex flex-col gap-2.5 sm:gap-3 overflow-hidden">
      {/* Compact Live Telemetry Header */}
      <section className="shrink-0 rounded-2xl bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm px-3.5 py-2.5 sm:px-4 sm:py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                <Radio size={11} className="animate-pulse" />
                LIVE
              </span>
              {istTime && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  <Clock size={11} />
                  {istTime}
                </span>
              )}
              <h1 className="text-sm sm:text-lg lg:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
                Live Weather Warnings
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => fetchData(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold
                         bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700
                         text-slate-700 dark:text-slate-200 transition disabled:opacity-60"
            >
              <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">{refreshing ? 'Syncing...' : 'Refresh'}</span>
            </button>

            {canUpload && (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold
                           bg-sky-600 hover:bg-sky-700 text-white shadow-sm transition"
              >
                <Upload size={13} />
                <span className="hidden sm:inline">Upload</span>
              </Link>
            )}
          </div>
        </div>

        {/* Dynamic Category Filter Pills */}
        <div className="mt-2 pt-2 border-t border-slate-200/70 dark:border-slate-800/70 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] sm:text-xs font-semibold transition ${
              selectedCategory === 'all'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <span>All</span>
            <span className="px-1.5 rounded-full text-[10px] bg-black/10 dark:bg-white/10">
              {categoryCounts.all || 0}
            </span>
          </button>

          {categories.map((cat) => {
            const meta = getCategoryMeta(cat.slug, categories);
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] sm:text-xs font-semibold transition ${
                  selectedCategory === cat.slug
                    ? `${meta.activePillClass} shadow-sm`
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <CategoryIcon icon={cat.icon} size={13} />
                <span>{cat.name}</span>
                <span className="px-1.5 rounded-full text-[10px] bg-black/10 dark:bg-white/10">
                  {categoryCounts[cat.slug] || 0}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Viewport-Fitted Carousel Area */}
      <div className="flex-1 min-h-0 flex flex-col">
        {loading ? (
          <div className="flex-1 rounded-3xl bg-white/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-6 animate-pulse flex flex-col gap-3">
            <div className="h-5 w-40 bg-slate-200 dark:bg-slate-800 rounded-lg" />
            <div className="flex-1 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          </div>
        ) : (
          <CarouselViewer
            images={filteredImages}
            categories={categories}
            selectedCategory={selectedCategory}
            fetchError={fetchError}
            onRefresh={() => fetchData(true)}
          />
        )}
      </div>
    </div>
  );
}
