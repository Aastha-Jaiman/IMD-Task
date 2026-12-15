'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Maximize2,
  Minimize2,
  ExternalLink,
  Clock,
  CloudOff,
  Upload,
  User,
  RefreshCw,
} from 'lucide-react';
import {
  formatTimeRemaining,
  getCategoryMeta,
} from '@/utils/weatherMeta';
import CategoryIcon from './CategoryIcon';
import { getToken, hasPermission } from '@/utils/auth';

const CarouselViewer = ({
  images = [],
  categories = [],
  selectedCategory = 'all',
  fetchError = false,
  onRefresh,
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [intervalMs, setIntervalMs] = useState(10000);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [canUpload, setCanUpload] = useState(false);
  const touchStartX = useRef(null);

  useEffect(() => {
    setCanUpload(!!getToken() && hasPermission('canUpload'));
  }, []);

  useEffect(() => {
    setCurrentSlide(0);
  }, [selectedCategory, images.length]);

  const nextSlide = useCallback(() => {
    if (images.length === 0) return;
    setCurrentSlide((prev) => (prev + 1) % images.length);
  }, [images.length]);

  const prevSlide = useCallback(() => {
    if (images.length === 0) return;
    setCurrentSlide((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  useEffect(() => {
    if (!isPlaying || images.length <= 1) return;
    const timer = setInterval(nextSlide, intervalMs);
    return () => clearInterval(timer);
  }, [isPlaying, intervalMs, images.length, nextSlide]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'ArrowRight') nextSlide();
      else if (e.key === 'ArrowLeft') prevSlide();
      else if (e.key === 'Escape' && isFullscreen) setIsFullscreen(false);
      else if (e.key === ' ' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'BUTTON') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [nextSlide, prevSlide, isFullscreen]);

  // Empty State (Works cleanly for both guests without login & logged-in users)
  if (!images || images.length === 0) {
    return (
      <div className="flex-1 min-h-0 rounded-3xl bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col items-center justify-center text-center gap-4 shadow-sm">
        <div className="w-16 h-16 rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center">
          <CloudOff size={32} />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            No Data Available
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {fetchError
              ? 'No weather images could be loaded right now. Please try refreshing.'
              : selectedCategory === 'all'
              ? 'No weather warnings or images have been published yet. Live advisories will appear here automatically once uploaded.'
              : `No active images found for the "${selectedCategory}" category.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition"
            >
              <RefreshCw size={15} />
              Refresh
            </button>
          )}
          {canUpload && (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-sky-600 hover:bg-sky-700 text-white shadow-sm transition"
            >
              <Upload size={15} />
              Upload Image
            </Link>
          )}
        </div>
      </div>
    );
  }

  const activeImage = images[currentSlide] || images[0];
  const categoryMeta = getCategoryMeta(activeImage.category, categories);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 45) {
      if (diff > 0) nextSlide();
      else prevSlide();
    }
    touchStartX.current = null;
  };

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl p-3 sm:p-5 flex flex-col gap-3 overflow-hidden'
          : 'flex-1 min-h-0 rounded-3xl bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 shadow-xl shadow-slate-900/5 p-2.5 sm:p-4 flex flex-col gap-2.5 overflow-hidden'
      }
    >
      {/* Top Info & Controls Bar */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider border ${categoryMeta.badgeClass}`}
          >
            <CategoryIcon icon={categoryMeta.icon} size={13} />
            {categoryMeta.name}
          </span>
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
              isFullscreen
                ? 'bg-white/10 text-slate-200'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Clock size={11} />
            {formatTimeRemaining(activeImage.createdAt)}
          </span>
        </div>

        {/* Playback & View Controls */}
        <div className="flex items-center gap-1.5">
          <span
            className={`text-[11px] font-semibold px-2 py-1 rounded-lg ${
              isFullscreen
                ? 'bg-white/10 text-slate-200'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {currentSlide + 1} / {images.length}
          </span>

          <select
            aria-label="Slide duration"
            value={intervalMs}
            onChange={(e) => setIntervalMs(Number(e.target.value))}
            className={`text-[11px] font-semibold px-2 py-1 rounded-lg border outline-none cursor-pointer ${
              isFullscreen
                ? 'bg-slate-900 text-white border-slate-700'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
            }`}
          >
            <option value={5000}>5s</option>
            <option value={10000}>10s</option>
            <option value={15000}>15s</option>
          </select>

          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
            className={`p-1.5 rounded-lg transition ${
              isFullscreen
                ? 'bg-white/10 hover:bg-white/20 text-white'
                : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            {isPlaying ? <Pause size={15} /> : <Play size={15} />}
          </button>

          <a
            href={activeImage.imageUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open original image"
            className={`p-1.5 rounded-lg transition ${
              isFullscreen
                ? 'bg-white/10 hover:bg-white/20 text-white'
                : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <ExternalLink size={15} />
          </a>

          <button
            type="button"
            onClick={() => setIsFullscreen((f) => !f)}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            className={`p-1.5 rounded-lg transition ${
              isFullscreen
                ? 'bg-white/10 hover:bg-white/20 text-white'
                : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>
        </div>
      </div>

      {/* Main Image Stage */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative flex-1 min-h-0 w-full overflow-hidden rounded-2xl bg-slate-950 border border-slate-200/20 dark:border-slate-800 select-none"
      >
        <div
          className={`pointer-events-none absolute inset-0 bg-gradient-to-tr ${categoryMeta.glowClass} opacity-60`}
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={activeImage._id || currentSlide}
            className="absolute inset-0 flex items-center justify-center p-1.5 sm:p-3"
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          >
            <img
              src={activeImage.imageUrl}
              alt={`${categoryMeta.name} weather advisory`}
              className="object-contain w-full h-full max-w-full max-h-full rounded-xl"
            />
          </motion.div>
        </AnimatePresence>

        {/* Bottom Attribution Strip */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-3.5 py-2.5 sm:px-5 sm:py-3 text-white">
          <div className="flex flex-wrap items-center gap-3 text-[11px] sm:text-xs text-slate-200">
            {activeImage.uploadedBy?.email && (
              <span className="inline-flex items-center gap-1">
                <User size={12} />
                {activeImage.uploadedBy.name || activeImage.uploadedBy.email}
              </span>
            )}
            {activeImage.createdAt && (
              <span>{new Date(activeImage.createdAt).toLocaleString()}</span>
            )}
          </div>
        </div>

        {/* Navigation Arrows */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous slide"
              className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-20 p-1.5 sm:p-2.5 rounded-full
                         bg-black/45 hover:bg-black/75 text-white backdrop-blur-md border border-white/15 transition"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next slide"
              className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-20 p-1.5 sm:p-2.5 rounded-full
                         bg-black/45 hover:bg-black/75 text-white backdrop-blur-md border border-white/15 transition"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </>
        )}

        {/* Animated Autoplay Progress Bar */}
        {isPlaying && images.length > 1 && (
          <div className="absolute bottom-0 inset-x-0 h-1 bg-white/15">
            <motion.div
              key={`${currentSlide}-${intervalMs}-${isPlaying}`}
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: intervalMs / 1000, ease: 'linear' }}
              className="h-full bg-sky-400"
            />
          </div>
        )}
      </div>

      {/* Compact Thumbnail Strip */}
      {images.length > 1 && (
        <div className="shrink-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {images.map((img, idx) => {
            const selected = idx === currentSlide;
            return (
              <button
                key={img._id || idx}
                type="button"
                onClick={() => setCurrentSlide(idx)}
                className={`relative shrink-0 w-12 h-9 sm:w-16 sm:h-11 rounded-lg overflow-hidden border-2 transition-all ${
                  selected
                    ? 'border-sky-500 ring-2 ring-sky-500/30'
                    : 'border-transparent opacity-60 hover:opacity-100'
                }`}
              >
                <img
                  src={img.imageUrl}
                  alt={`Thumbnail ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CarouselViewer;
