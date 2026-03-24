import { Platform, StyleSheet } from 'react-native';

// iOS Human Interface Guidelines 기반 색상 시스템
export const colors = {
  // 주요 액센트 컬러
  primary: '#007AFF',
  primaryDark: '#0A84FF',        // 다크 모드용
  success: '#34C759',
  warning: '#FF9500',
  error: '#FF3B30',
  purple: '#AF52DE',
  teal: '#5AC8FA',

  // 배경색 (밝은 모드)
  background: '#F2F2F7',
  surface: '#FFFFFF',
  surfaceTertiary: '#E5E5EA',

  // 텍스트 색상
  textPrimary: '#1C1C1E',
  textSecondary: '#3C3C43',
  textHint: '#8E8E93',

  // 구분선 / 테두리
  separator: 'rgba(60, 60, 67, 0.18)',
  border: '#E5E5EA',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 40,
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
    ...Platform.select({ android: { elevation: 1 } }),
  },
} as const;

// 공통 스타일
export const commonStyles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.card,
    padding: spacing.md,
  },
});
