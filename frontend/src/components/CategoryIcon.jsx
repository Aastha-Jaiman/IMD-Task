'use client';

import { Icon as IconifyIcon } from '@iconify/react';
import { getWeatherIcon } from '@/utils/weatherMeta';

export default function CategoryIcon({
  icon,
  size = 18,
  className = '',
}) {
  if (typeof icon === 'string' && icon.includes(':')) {
    return (
      <IconifyIcon
        icon={icon}
        width={size}
        height={size}
        className={`inline-block shrink-0 ${className}`}
      />
    );
  }

  const LucideFallback = getWeatherIcon(icon);
  return <LucideFallback size={size} className={`shrink-0 ${className}`} />;
}
