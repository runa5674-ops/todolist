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

  // 시맨틱 배경 (카드/알림용)
  warningBackground: '#FFF8E1',
  errorBackground: '#FFF0F0',
  spicyBackground: '#FFF3E0',
  successBackground: '#E8F5E9',

  // 텍스트 색상
  textPrimary: '#1C1C1E',
  textSecondary: 'rgba(60, 60, 67, 0.6)',  // CLAUDE.md 60% opacity
  textHint: '#8E8E93',
  textOnPrimary: '#FFFFFF',  // 파란/컬러 배경 위 텍스트

  // 구분선 / 테두리
  separator: 'rgba(60, 60, 67, 0.18)',
  border: '#E5E5EA',
} as const;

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
