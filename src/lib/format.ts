import type { Settings } from '@/data/types';

export function formatTemp(c: number, unit: Settings['tempUnit']): string {
  return unit === 'F' ? `${((c * 9) / 5 + 32).toFixed(1)} °F` : `${c.toFixed(1)} °C`;
}

export function timeAgo(ts: number, now = Date.now()): string {
  const s = Math.max(0, Math.round((now - ts) / 1000));
  if (s < 10) return 'just now';
  if (s < 60) return `${s}s ago`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return `${d} d ago`;
}

export function formatNumber(n: number): string {
  return Math.round(n).toLocaleString('en-IN');
}

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
