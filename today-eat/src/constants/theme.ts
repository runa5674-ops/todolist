import { Platform, StyleSheet } from 'react-native';

// iOS Human Interface Guidelines 기반 색상 시스템

// 밝은 모드 색상
export const lightColors = {
  primary: '#007AFF',
  primaryDark: '#0A84FF',
  success: '#34C759',
  warning: '#FF9500',
  error: '#FF3B30',
  purple: '#AF52DE',
  teal: '#5AC8FA',

  background: '#F2F2F7',
  surface: '#FFFFFF',
  surfaceTertiary: '#E5E5EA',

  warningBackground: '#FFF8E1',
  errorBackground: '#FFF0F0',
  spicyBackground: '#FFF3E0',
  successBackground: '#E8F5E9',

  textPrimary: '#1C1C1E',
  textSecondary: 'rgba(60, 60, 67, 0.6)',
  textHint: '#8E8E93',
  textOnPrimary: '#FFFFFF',

  separator: 'rgba(60, 60, 67, 0.18)',
  border: '#E5E5EA',
} as const;

// 다크 모드 색상
export const darkColors = {
  primary: '#0A84FF',
  primaryDark: '#0A84FF',
  success: '#30D158',
  warning: '#FF9F0A',
  error: '#FF453A',
  purple: '#BF5AF2',
  teal: '#64D2FF',

  background: '#000000',
  surface: '#1C1C1E',
  surfaceTertiary: '#3A3A3C',

  warningBackground: '#3A2F00',
  errorBackground: '#3A1010',
  spicyBackground: '#3A2500',
  successBackground: '#0A3A0A',

  textPrimary: '#FFFFFF',
  textSecondary: 'rgba(235, 235, 245, 0.6)',
  textHint: '#8E8E93',
  textOnPrimary: '#FFFFFF',

  separator: 'rgba(255, 255, 255, 0.1)',
  border: '#38383A',
} as const;

// 컬러 타입 (두 모드 공통 — 리터럴 타입 대신 string 기반)
export type ThemeColors = {
  [K in keyof typeof lightColors]: string;
};

// 기본 내보내기 (밝은 모드 — 하위 호환)
export const colors = lightColors;

// 8pt 그리드 기반 간격 시스템
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,     // spacing.sm + 4 대체
  base: 16,   // 기존 md → base로 이동 (화면 좌우 패딩 등)
  lg: 24,     // 기존 xl → lg로 이동
  xl: 32,
  xxl: 40,
  xxxl: 60,   // spacing.xxl + 20 대체
} as const;

// iOS 타이포그래피 스케일
export const fontSize = {
  caption: 12,
  footnote: 13,
  subheadline: 15,
  callout: 16,
  body: 17,
  headline: 17,
  title3: 20,
  title2: 22,
  title1: 28,
  largeTitle: 34,
} as const;

export const fontWeight = {
  regular: '400' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

// 둥근 한국어 폰트 (Jua)
export const fontFamily = {
  rounded: 'Dunggeunmiso',  // 학교안심 둥근미소 폰트
} as const;

export const borderRadius = {
  tag: 6,
  button: 10,
  card: 12,
  modal: 16,
  pill: 9999,
} as const;

// iOS 스타일 그림자 (최소한만 사용)
export const shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
};

// 공통 스타일
export const commonStyles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.card,
    padding: spacing.base,
  },
});
