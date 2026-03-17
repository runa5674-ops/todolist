import { StyleSheet } from 'react-native';

export const colors = {
  primary: '#FF6B35',
  primaryPressed: '#E55A2B',
  background: '#FFFFFF',
  textPrimary: '#333333',
  textSecondary: '#666666',
  textDisabled: '#767676', // WCAG AA 준수 (4.5:1 이상)
  border: '#E0E0E0',
  error: '#DC3545',
  success: '#28A745',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const fontSize = {
  sm: 14,
  md: 16,
  lg: 18,
  xl: 24,
  xxl: 32,
} as const;

// 공통 스타일
export const commonStyles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  screenContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  screenTitle: {
    fontSize: fontSize.xl,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  placeholderText: {
    fontSize: fontSize.md,
    color: colors.textDisabled,
  },
});
