import { Platform, useColorScheme } from 'react-native';

const light = {
  bg: '#F5F6FA',
  card: '#FFFFFF',
  cardAlt: '#EEF0F7',
  text: '#111827',
  textMuted: '#6B7280',
  border: '#E5E7EB',
  primary: '#4F46E5',
  /** Solid fill behind white text (buttons, active chips). */
  primarySolid: '#4F46E5',
  primarySoft: '#E0E7FF',
  success: '#16A34A',
  successSoft: '#DCFCE7',
  warning: '#D97706',
  warningSoft: '#FEF3C7',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  heart: '#E11D48',
  overlay: 'rgba(17,24,39,0.45)',
};

export type Colors = typeof light;

const dark: Colors = {
  bg: '#0B0F19',
  card: '#151B2B',
  cardAlt: '#1E2638',
  text: '#F3F4F6',
  textMuted: '#9CA3AF',
  border: '#263045',
  primary: '#818CF8',
  primarySolid: '#4F46E5',
  primarySoft: '#262B57',
  success: '#22C55E',
  successSoft: '#123222',
  warning: '#F59E0B',
  warningSoft: '#3A2A0E',
  danger: '#F87171',
  dangerSoft: '#3B1717',
  heart: '#FB7185',
  overlay: 'rgba(0,0,0,0.6)',
};

export function useTheme() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  return { colors: isDark ? dark : light, isDark };
}

/** SVG text uses the platform default font natively; web needs an explicit stack. */
export const svgFont = Platform.OS === 'web' ? 'system-ui, -apple-system, Segoe UI, sans-serif' : undefined;

export const radius = { sm: 10, md: 16, lg: 24, pill: 999 };
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };
