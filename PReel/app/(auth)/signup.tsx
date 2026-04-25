import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import Button from '@/components/Button';
import Input from '@/components/Input';
import useAuth from '@/hooks/useAuth';
import { validateSignUpForm, ValidationErrors } from '@/utils/validation';
import { Colors } from '@/constants/colors';
import { Spacing, SCREEN_PADDING } from '@/constants/spacing';
import { Typography } from '@/constants/typography';

export default function SignUpScreen() {
  const router = useRouter();
  const { signUp } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [loading, setLoading] = useState(false);

  // 회원가입 처리
  const handleSignUp = async () => {
    // 유효성 검사
    const validationErrors = validateSignUpForm(email, password, confirmPassword);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});

    // Firebase 회원가입
    setLoading(true);
    const result = await signUp(email.trim(), password);
    setLoading(false);

    if (!result.success) {
      Alert.alert('회원가입 실패', result.error);
    }
    // 성공 시 자동 로그인 → _layout.tsx가 홈으로 이동
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* 헤더 */}
        <View style={styles.headerSection}>
          <Text style={styles.title}>회원가입</Text>
          <Text style={styles.subtitle}>PReel 계정을 만들어보세요</Text>
        </View>

        {/* 입력 폼 */}
        <View style={styles.formSection}>
          <Input
            label="이메일"
            placeholder="example@email.com"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Input
            label="비밀번호"
            placeholder="6자 이상 입력하세요"
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            secureTextEntry
            helperText="비밀번호는 6자 이상이어야 합니다."
          />

          <Input
            label="비밀번호 확인"
            placeholder="비밀번호를 다시 입력하세요"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            error={errors.confirmPassword}
            secureTextEntry
          />

          <Button
            title="회원가입"
            onPress={handleSignUp}
            loading={loading}
            fullWidth
          />
        </View>

        {/* 로그인 링크 */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>이미 계정이 있으신가요? </Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.footerLink}>로그인</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: SCREEN_PADDING,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: Spacing.xxxxl,
  },
  title: {
    ...Typography.title,
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
  },
  formSection: {
    marginBottom: Spacing.xxl,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  footerLink: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
});
