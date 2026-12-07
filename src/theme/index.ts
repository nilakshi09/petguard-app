import { Platform, useColorScheme } from 'react-native';

const light = {
  bg: '#F6F7FB',
  card: '#FFFFFF',
  cardAlt: '#EEF0F7',
  text: '#0F172A',
  textMuted: '#64748B',
  border: '#E6E8F0',
  primary: '#5B4BF5',
  /** Solid fill behind white text (buttons, active chips). */
  primarySolid: '#5B4BF5',
  primarySoft: '#ECEAFF',
  success: '#16A34A',
  successSoft: '#DCFCE7',
  warning: '#D97706',
  warningSoft: '#FEF3C7',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  heart: '#E11D48',
  overlay: 'rgba(15,23,42,0.45)',
  tabBar: 'rgba(255,255,255,0.92)',
};

export type Colors = typeof light;

const dark: Colors = {
  bg: '#090C16',
  card: '#131A2A',
  cardAlt: '#1C2436',
  text: '#F1F5F9',
  textMuted: '#94A3B8',
  border: '#232C40',
  primary: '#A29BFE',
  primarySolid: '#5B4BF5',
  primarySoft: '#25214F',
  success: '#22C55E',
  successSoft: '#10291B',
  warning: '#F59E0B',
  warningSoft: '#33250C',
  danger: '#F87171',
  dangerSoft: '#381616',
  heart: '#FB7185',
  overlay: 'rgba(0,0,0,0.6)',
  tabBar: 'rgba(19,26,42,0.92)',
};

/** Brand gradient used for hero areas and the welcome screen. */
export const gradients = {
  brand: ['#4338CA', '#6D28D9', '#9333EA'] as const,
  brandSoft: ['#5B4BF5', '#8B5CF6'] as const,
  danger: ['#DC2626', '#E11D48'] as const,
};

export function useTheme() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  return { colors: isDark ? dark : light, isDark };
}

/** Plus Jakarta Sans, loaded in the root layout. Use fontFamily instead of fontWeight. */
export const font = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
};

/** SVG text font: the app font natively; web needs a fallback stack too. */
export const svgFont = Platform.OS === 'web' ? `${font.semibold}, system-ui, sans-serif` : font.semibold;

export const radius = { sm: 12, md: 20, lg: 28, pill: 999 };
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };

/** Height reserved at the bottom of tab screens for the floating tab bar. */
export const TAB_BAR_SPACE = 110;
