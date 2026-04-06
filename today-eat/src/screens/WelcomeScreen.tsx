import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Alert, ActivityIndicator, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';
import { colors, fontSize, spacing, borderRadius, fontFamily } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { signInWithGoogle } from '../services/googleAuth';
import GoogleLogo from '../components/GoogleLogo';

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export default function WelcomeScreen() {
  const navigation = useNavigation<Navigation>();
  const { colors: c } = useTheme();
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (error: any) {
      if (error?.code !== 'auth/popup-closed-by-user') {
        Alert.alert('오류', 'Google 로그인에 실패했습니다.');
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: c.background }]}>
      <View style={styles.content}>
        {/* 로고 */}
        <Text style={styles.logo}>🍽️</Text>
        <Text style={[styles.title, { color: c.textPrimary }]}>오늘 뭐 먹지?</Text>
        <Text style={[styles.subtitle, { color: c.textHint }]}>
          냉장고 재료로 AI가 메뉴를 추천해드려요
        </Text>
      </View>

      {/* 버튼 영역 */}
      <View style={styles.buttonArea}>
        {/* Google 로그인 (웹에서만 표시) */}
        {Platform.OS === 'web' && (
          <>
            <Pressable
              style={({ pressed }) => [
                styles.googleButton,
                { backgroundColor: c.surface, borderColor: c.border },
                pressed && { opacity: 0.85 },
                googleLoading && { opacity: 0.6 },
              ]}
              onPress={handleGoogleLogin}
              disabled={googleLoading}
              accessibilityRole="button"
              accessibilityLabel="Google 계정으로 로그인"
            >
              {googleLoading ? (
                <ActivityIndicator size="small" color={c.textPrimary} />
              ) : (
                <>
                  <GoogleLogo size={20} />
                  <Text style={[styles.googleButtonText, { color: c.textPrimary }]}>
                    Google로 계속하기
                  </Text>
                </>
              )}
            </Pressable>

            {/* 구분선 */}
            <View style={styles.dividerRow}>
              <View style={[styles.dividerLine, { backgroundColor: c.border }]} />
              <Text style={[styles.dividerText, { color: c.textHint }]}>또는</Text>
              <View style={[styles.dividerLine, { backgroundColor: c.border }]} />
            </View>
          </>
        )}

        {/* 이메일 회원가입 */}
        <Pressable
          style={({ pressed }) => [styles.primaryButton, pressed && { opacity: 0.85 }]}
          onPress={() => navigation.navigate('SignUp')}
          accessibilityRole="button"
          accessibilityLabel="이메일로 회원가입"
        >
          <Text style={styles.primaryButtonText}>이메일로 시작하기</Text>
        </Pressable>

        {/* 기존 로그인 */}
        <Pressable
          style={({ pressed }) => [
            styles.secondaryButton,
            { backgroundColor: c.surfaceTertiary },
            pressed && { opacity: 0.85 },
          ]}
          onPress={() => navigation.navigate('Login')}
          accessibilityRole="button"
          accessibilityLabel="로그인"
        >
          <Text style={[styles.secondaryButtonText, { color: c.textPrimary }]}>
            이미 계정이 있어요
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
  },
  logo: {
    fontSize: 72,
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: 36,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
    letterSpacing: -0.3,
    lineHeight: 44,
  },
  subtitle: {
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.textHint,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 24,
  },
  buttonArea: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  // Google 버튼
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.card,
    paddingVertical: 14,
    borderWidth: 0.5,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  googleIcon: {
    fontSize: fontSize.title3,
    fontWeight: '700',
    color: '#4285F4',
  },
  googleButtonText: {
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
  },
  // 구분선
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  dividerLine: {
    flex: 1,
    height: 0.5,
    backgroundColor: colors.border,
  },
  dividerText: {
    fontSize: fontSize.footnote,
    fontFamily: fontFamily.rounded,
    color: colors.textHint,
  },
  // 이메일 회원가입
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.card,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: colors.textOnPrimary,
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
  },
  // 기존 로그인
  secondaryButton: {
    backgroundColor: colors.surfaceTertiary,
    borderRadius: borderRadius.card,
    paddingVertical: 16,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
  },
});
