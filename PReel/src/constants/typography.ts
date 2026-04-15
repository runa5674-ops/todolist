import { TextStyle } from 'react-native';

// PReel 타이포그래피 시스템
export const Typography: Record<string, TextStyle> = {
  // 제목
  h1: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 36,
    color: '#1A1A2E',
  },
  h2: {
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 30,
    color: '#1A1A2E',
  },
  h3: {
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 26,
    color: '#1A1A2E',
  },

  // 본문
  bodyLarge: {
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 24,
    color: '#1A1A2E',
  },
  body: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 22,
    color: '#1A1A2E',
  },
  bodySmall: {
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 18,
    color: '#6B7280',
  },
  bodyBold: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 22,
    color: '#1A1A2E',
  },

  // 캡션
  caption: {
    fontSize: 11,
    fontWeight: '400',
    lineHeight: 16,
    color: '#9CA3AF',
  },

  // 버튼
  button: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
  },
  buttonSmall: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
};
