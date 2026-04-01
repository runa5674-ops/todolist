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
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../services/firebase';
import { colors, fontSize, spacing, borderRadius, fontFamily } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';

export default function SignUpScreen() {
  const { colors: c } = useTheme();
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);

  const handleSignUp = async () => {
    if (!nickname.trim()) {
      Alert.alert('알림', '닉네임을 입력해주세요.');
      return;
    }
    if (nickname.trim().length > 20) {
      Alert.alert('알림', '닉네임은 20자 이하로 입력해주세요.');
      return;
    }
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
      // Firebase Auth 계정 생성
      const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);

      // 프로필에 닉네임 저장
      await updateProfile(credential.user, { displayName: nickname.trim() });

      // Firestore에 유저 프로필 저장
      await setDoc(doc(db, 'users', credential.user.uid), {
        displayName: nickname.trim(),
        preferences: {
          favorites: [],
          allergies: [],
          dietaryRestrictions: [],
          spicyLevel: 3,
        },
        createdAt: serverTimestamp(),
      });
    } catch (error: any) {
      const errorMessages: Record<string, string> = {
        'auth/email-already-in-use': '이미 사용 중인 이메일입니다.',
        'auth/invalid-email': '올바른 이메일 형식이 아닙니다.',
        'auth/weak-password': '비밀번호가 너무 약합니다.',
      };
      const message = errorMessages[error.code] || '회원가입에 실패했습니다. 다시 시도해주세요.';
      Alert.alert('오류', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: c.background }]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.content}>
          <Text style={[styles.title, { color: c.textPrimary }]}>회원가입</Text>
          <Text style={[styles.subtitle, { color: c.textHint }]}>
            간단한 정보만 입력하면 바로 시작할 수 있어요
          </Text>

          <View style={styles.form}>
            {/* 닉네임 */}
            <View>
              <Text style={[styles.label, { color: c.textHint }]}>닉네임</Text>
              <TextInput
                style={[styles.input, { backgroundColor: c.surface, color: c.textPrimary, borderColor: c.border }]}
                placeholder="어떻게 불러드릴까요?"
                placeholderTextColor={c.textHint}
                value={nickname}
                onChangeText={setNickname}
                maxLength={20}
                returnKeyType="next"
                onSubmitEditing={() => emailRef.current?.focus()}
                accessibilityLabel="닉네임 입력"
              />
            </View>

            {/* 이메일 */}
            <View>
              <Text style={[styles.label, { color: c.textHint }]}>이메일</Text>
              <TextInput
                ref={emailRef}
                style={[styles.input, { backgroundColor: c.surface, color: c.textPrimary, borderColor: c.border }]}
                placeholder="example@email.com"
                placeholderTextColor={c.textHint}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
                accessibilityLabel="이메일 입력"
              />
            </View>

            {/* 비밀번호 */}
            <View>
              <Text style={[styles.label, { color: c.textHint }]}>비밀번호</Text>
              <TextInput
                ref={passwordRef}
                style={[styles.input, { backgroundColor: c.surface, color: c.textPrimary, borderColor: c.border }]}
                placeholder="6자 이상 입력해주세요"
                placeholderTextColor={c.textHint}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                returnKeyType="done"
                onSubmitEditing={handleSignUp}
                accessibilityLabel="비밀번호 입력"
              />
            </View>

            {/* 가입 버튼 */}
            <Pressable
              style={({ pressed }) => [
                styles.button,
                pressed && { opacity: 0.85 },
                loading && { opacity: 0.6 },
              ]}
              onPress={handleSignUp}
              disabled={loading}
              accessibilityRole="button"
              accessibilityLabel="회원가입 완료"
            >
              {loading ? (
                <ActivityIndicator color={colors.textOnPrimary} />
              ) : (
                <Text style={styles.buttonText}>가입하기</Text>
              )}
            </Pressable>
          </View>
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
    paddingHorizontal: spacing.lg,
  },
  title: {
    fontSize: fontSize.title1,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.textHint,
    marginBottom: spacing.xl,
  },
  form: {
    gap: spacing.base,
  },
  label: {
    fontSize: fontSize.footnote,
    fontFamily: fontFamily.rounded,
    color: colors.textHint,
    marginBottom: spacing.xs,
    marginLeft: 2,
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
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  buttonText: {
    color: colors.textOnPrimary,
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
  },
});
