import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../services/firebase';
import { colors, fontSize, spacing, borderRadius, fontFamily } from '../constants/theme';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef<TextInput>(null);

  const handleAuth = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('알림', '이메일과 비밀번호를 입력해주세요.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('알림', '비밀번호는 6자 이상이어야 합니다.');
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (error: any) {
      const errorMessages: Record<string, string> = {
        'auth/email-already-in-use': '이미 사용 중인 이메일입니다.',
        'auth/invalid-email': '올바른 이메일 형식이 아닙니다.',
        'auth/weak-password': '비밀번호가 너무 약합니다.',
        'auth/user-not-found': '등록되지 않은 이메일입니다.',
        'auth/wrong-password': '비밀번호가 틀렸습니다.',
        'auth/invalid-credential': '이메일 또는 비밀번호가 올바르지 않습니다.',
      };
      const message = errorMessages[error.code] || '인증에 실패했습니다. 다시 시도해주세요.';
      Alert.alert('오류', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        {/* 로고 영역 */}
        <Text style={styles.logo}>🍽️</Text>
        <Text style={styles.title}>오늘 뭐 먹지?</Text>
        <Text style={styles.subtitle}>
          {isSignUp ? '회원가입하고 맞춤 추천 받기' : '로그인하고 메뉴 추천 받기'}
        </Text>

        {/* 입력 폼 */}
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="이메일"
            placeholderTextColor={colors.textHint}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
            accessibilityLabel="이메일 입력"
          />
          <TextInput
            ref={passwordRef}
            style={styles.input}
            placeholder="비밀번호"
            placeholderTextColor={colors.textHint}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            returnKeyType="done"
            onSubmitEditing={handleAuth}
            accessibilityLabel="비밀번호 입력"
          />

          {/* Primary 버튼 */}
          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && { opacity: 0.8 },
              loading && { opacity: 0.6 },
            ]}
            onPress={handleAuth}
            disabled={loading}
            accessibilityRole="button"
            accessibilityLabel={isSignUp ? '회원가입' : '로그인'}
          >
            {loading ? (
              <ActivityIndicator color={colors.textOnPrimary} />
            ) : (
              <Text style={styles.buttonText}>
                {isSignUp ? '회원가입' : '로그인'}
              </Text>
            )}
          </Pressable>
        </View>

        {/* 전환 링크 */}
        <Pressable
          onPress={() => setIsSignUp(!isSignUp)}
          style={({ pressed }) => [
            styles.switchButton,
            pressed && { opacity: 0.6 },
          ]}
          accessibilityRole="button"
          accessibilityLabel={isSignUp ? '로그인으로 전환' : '회원가입으로 전환'}
        >
          <Text style={styles.switchText}>
            {isSignUp ? '이미 계정이 있나요? ' : '계정이 없나요? '}
            <Text style={styles.switchLink}>
              {isSignUp ? '로그인' : '회원가입'}
            </Text>
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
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
    fontSize: 56,
    marginBottom: spacing.base,
  },
  title: {
    fontSize: fontSize.largeTitle,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.textHint,
    marginTop: spacing.xs,
    marginBottom: spacing.xxl,
  },
  form: {
    width: '100%',
    maxWidth: 340,
    gap: spacing.md,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.button,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.card,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  buttonText: {
    color: colors.textOnPrimary,
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
  },
  switchButton: {
    marginTop: spacing.lg,
    minHeight: 44,
    justifyContent: 'center',
  },
  switchText: {
    fontSize: fontSize.subheadline,
    fontFamily: fontFamily.rounded,
    color: colors.textHint,
  },
  switchLink: {
    color: colors.primary,
    fontFamily: fontFamily.rounded,
  },
});
