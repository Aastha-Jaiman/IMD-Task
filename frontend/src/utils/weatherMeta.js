import {
  Sun,
  Cloud,
  CloudRain,
  CloudDrizzle,
  CloudLightning,
  CloudSnow,
  CloudFog,
  CloudSun,
  CloudMoon,
  Wind,
  Thermometer,
  ThermometerSun,
  ThermometerSnowflake,
  Droplets,
  Umbrella,
  Waves,
  Tornado,
  Zap,
  Snowflake,
  Flame,
  Eye,
  AlertTriangle,
  ShieldAlert,
  Compass,
  Gauge,
  Sunrise,
  Sunset,
  Moon,
  Sparkles,
  Activity,
} from 'lucide-react';

export const CATEGORY_COLORS = {
  amber: {
    badgeClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
    activePillClass: 'bg-amber-500 text-white shadow-amber-500/25',
    glowClass: 'from-amber-500/20 via-orange-500/10 to-transparent',
  },
  slate: {
    badgeClass: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30',
    activePillClass: 'bg-slate-700 dark:bg-slate-600 text-white shadow-slate-500/25',
    glowClass: 'from-slate-500/20 via-sky-500/10 to-transparent',
  },
  sky: {
    badgeClass: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
    activePillClass: 'bg-sky-600 text-white shadow-sky-500/25',
    glowClass: 'from-sky-500/20 via-cyan-500/10 to-transparent',
  },
  rose: {
    badgeClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
    activePillClass: 'bg-rose-600 text-white shadow-rose-500/25',
    glowClass: 'from-rose-500/20 via-violet-500/10 to-transparent',
  },
  indigo: {
    badgeClass: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
    activePillClass: 'bg-indigo-600 text-white shadow-indigo-500/25',
    glowClass: 'from-indigo-500/20 via-blue-500/10 to-transparent',
  },
};

export const DEFAULT_ICONIFY_ICONS = [
  'mdi:weather-sunny',
  'mdi:weather-partly-cloudy',
  'mdi:weather-cloudy',
  'mdi:weather-rainy',
  'mdi:weather-pouring',
  'mdi:weather-lightning',
  'mdi:weather-lightning-rainy',
  'mdi:weather-windy',
  'mdi:weather-fog',
  'mdi:weather-hazy',
  'mdi:weather-snowy',
  'mdi:weather-hail',
  'mdi:weather-tornado',
  'mdi:thermometer-high',
  'mdi:thermometer-low',
  'mdi:waves-arrow-up',
  'mdi:alert-outline',
  'mdi:shield-alert-outline',
  'mdi:weather-sunset',
  'mdi:weather-night',
  'lucide:sun',
  'lucide:cloud-rain',
  'lucide:cloud-lightning',
  'lucide:sparkles',
];

export const CATEGORY_ICONS_MAP = {
  sun: Sun,
  'cloud-sun': CloudSun,
  cloud: Cloud,
  'cloud-rain': CloudRain,
  'cloud-drizzle': CloudDrizzle,
  'cloud-lightning': CloudLightning,
  zap: Zap,
  tornado: Tornado,
  wind: Wind,
  'cloud-fog': CloudFog,
  eye: Eye,
  'cloud-snow': CloudSnow,
  snowflake: Snowflake,
  'thermometer-sun': ThermometerSun,
  'thermometer-snowflake': ThermometerSnowflake,
  thermometer: Thermometer,
  flame: Flame,
  droplets: Droplets,
  umbrella: Umbrella,
  waves: Waves,
  'alert-triangle': AlertTriangle,
  'shield-alert': ShieldAlert,
  sunrise: Sunrise,
  sunset: Sunset,
  moon: Moon,
  'cloud-moon': CloudMoon,
  compass: Compass,
  gauge: Gauge,
  activity: Activity,
  sparkles: Sparkles,
};

export const FALLBACK_CATEGORIES = [
  { _id: 'default-sunny', name: 'Sunny', slug: 'sunny', color: 'amber', icon: 'mdi:weather-sunny', isActive: true },
  { _id: 'default-cloudy', name: 'Cloudy', slug: 'cloudy', color: 'slate', icon: 'mdi:weather-cloudy', isActive: true },
  { _id: 'default-rainy', name: 'Rainy', slug: 'rainy', color: 'sky', icon: 'mdi:weather-rainy', isActive: true },
  { _id: 'default-stormy', name: 'Stormy', slug: 'stormy', color: 'rose', icon: 'mdi:weather-lightning', isActive: true },
  { _id: 'default-other', name: 'Other', slug: 'other', color: 'indigo', icon: 'lucide:sparkles', isActive: true },
];

export const getWeatherIcon = (iconName) => {
  return CATEGORY_ICONS_MAP[iconName] || Sparkles;
};

export const getDefaultColorForIcon = (iconName = '') => {
  const s = String(iconName).toLowerCase();
  if (/sun|heat|flame|hot|warm|sunrise|sunset|thermometer-high/.test(s)) return 'amber';
  if (/rain|pour|drizzle|water|drop|umbrella|wave|flood|snow|hail|cold|frost|ice|thermometer-low/.test(s)) return 'sky';
  if (/storm|lightning|thunder|zap|tornado|cyclone|alert|warning|danger|emergency/.test(s)) return 'rose';
  if (/cloud|fog|haze|mist|smog|wind|eye|night|moon/.test(s)) return 'slate';
  return 'indigo';
};

export const getCategoryMeta = (slug, categories = FALLBACK_CATEGORIES) => {
  const list = categories?.length ? categories : FALLBACK_CATEGORIES;
  const found =
    list.find((c) => c.slug === slug) ||
    FALLBACK_CATEGORIES.find((c) => c.slug === slug);
  const iconName = found?.icon || 'mdi:sparkles';
  const colorKey = found?.color || getDefaultColorForIcon(iconName);
  const colorStyle = CATEGORY_COLORS[colorKey] || CATEGORY_COLORS.indigo;
  return {
    slug: slug || 'other',
    name: found?.name || slug || 'Other',
    icon: iconName,
    ...colorStyle,
  };
};

export const formatTimeRemaining = (createdAt) => {
  if (!createdAt) return '24h TTL';
  const expiresAt = new Date(createdAt).getTime() + 24 * 60 * 60 * 1000;
  const diff = expiresAt - Date.now();
  if (diff <= 0) return 'Expiring soon';
  const hrs = Math.floor(diff / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${hrs}h ${mins}m left`;
};
