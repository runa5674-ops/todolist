import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Button from '@/components/Button';
import Input from '@/components/Input';
import useAuth from '@/hooks/useAuth';
import { Colors } from '@/constants/colors';
import { Spacing, SCREEN_PADDING } from '@/constants/spacing';
import { Typography } from '@/constants/typography';

// 간단한 이메일 형식 검사 (signup/login의 유효성 검사와 동일 기준)
const isValidEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { resetPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // 발송 완료 여부 — true면 입력 폼 대신 안내 화면 표시
  const [sent, setSent] = useState(false);

  // 비밀번호 재설정 링크 발송 처리
  const handleSendResetEmail = async () => {
    // 클라이언트 단 형식 검사 (Firebase 호출 전 빠른 피드백)
    if (!email.trim()) {
      setError('이메일을 입력해주세요.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('올바른 이메일 형식이 아닙니다.');
      return;
    }
    setError('');

    setLoading(true);
    const result = await resetPassword(email.trim());
    setLoading(false);

    if (result.success) {
      setSent(true);
    } else {
      setError(result.error || '이메일 발송에 실패했습니다.');
    }
  };

  // 공통 헤더 (뒤로가기 + 타이틀) — settings/link/upload와 동일 패턴
  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
        <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>비밀번호 찾기</Text>
      <View style={styles.headerSpacer} />
    </View>
  );

  // 발송 완료 화면 — 이메일 확인 안내 + 로그인 화면으로 돌아가기
  if (sent) {
    return (
      <SafeAreaView style={styles.container}>
        {renderHeader()}
        <View style={styles.successContainer}>
          <View style={styles.successIconCircle}>
            <Ionicons
              name="mail-outline"
              size={48}
              color={Colors.textWhite}
            />
          </View>
          <Text style={styles.successTitle}>이메일을 보냈어요</Text>
          <Text style={styles.successDesc}>
            <Text style={styles.successEmail}>{email}</Text>
            {'\n'}으로 비밀번호 재설정 링크를 보냈습니다.
          </Text>
          <Text style={styles.successHint}>
            이메일이 보이지 않으면{'\n'}스팸함도 확인해주세요.
          </Text>
          <View style={styles.successButtonWrapper}>
            <Button
              title="로그인 화면으로 돌아가기"
              onPress={() => router.back()}
              fullWidth
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {renderHeader()}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.subtitle}>
            가입하신 이메일을 입력하시면{'\n'}비밀번호 재설정 링크를 보내드립니다.
          </Text>

          <Input
            label="이메일"
            placeholder="example@email.com"
            value={email}
            onChangeText={setEmail}
            error={error}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Button
            title="재설정 링크 보내기"
            onPress={handleSendResetEmail}
            loading={loading}
            fullWidth
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex: {
    flex: 1,
  },

  // 헤더 (link/settings/upload와 동일 패턴)
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  backButton: {
    padding: Spacing.xs,
  },
  headerTitle: {
    flex: 1,
    ...Typography.heading,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 32,
  },

  // 본문
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: Spacing.xxl,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginBottom: Spacing.xxl,
    lineHeight: 22,
  },

  // 발송 완료 화면
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: Spacing.xxxxl,
  },
  successIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xxl,
  },
  successTitle: {
    ...Typography.title,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  successDesc: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  // 입력했던 이메일 강조 (사용자가 정확히 어디로 보냈는지 확인 가능)
  successEmail: {
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  successHint: {
    ...Typography.caption,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginBottom: Spacing.xxxl,
  },
  successButtonWrapper: {
    width: '100%',
    maxWidth: 320,
  },
});
