import { Platform } from 'react-native';

export const COLORS = {
  brand: '#0D9488',
  brandDark: '#0F766E',
  brandLight: '#14B8A6',
  brandSoft: '#F0FDFA',
  brandTint: '#CCFBF1',
  iosBlue: '#007AFF',
  iosBlueSoft: '#EFF6FF',
  success: '#34C759',
  successSoft: '#ECFDF5',
  urgent: '#FF3B30',
  urgentSoft: '#FEF2F2',
  warning: '#F59E0B',
  warningSoft: '#FFFBEB',
  bgGrouped: '#F2F2F7',
  bgSurface: '#FFFFFF',
  bgSubtle: '#E5E5EA',
  borderSubtle: '#E5E7EB',
  borderDefault: '#D1D5DB',
  textPrimary: '#0F172A',
  textMuted: '#374151',
  textSecondary: '#6B7280',
  textInverse: '#FFFFFF',
  black: '#000000',
};

export const SPACING = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
};

export const RADIUS = {
  sm: 12,
  md: 16,
  lg: 22,
  pill: 999,
};

export const SHADOWS = {
  card: Platform.select({
    ios: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
    },
    android: {
      elevation: 3,
    },
    default: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
    },
  }),
  floating: Platform.select({
    ios: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.12,
      shadowRadius: 20,
    },
    android: {
      elevation: 6,
    },
    default: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.12,
      shadowRadius: 20,
    },
  }),
};
