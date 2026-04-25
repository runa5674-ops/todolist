import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import Button from '@/components/Button';
import Input from '@/components/Input';
import JobCategoryPicker from '@/components/JobCategoryPicker';
import useAuth from '@/hooks/useAuth';
import useProfileSetup from '@/hooks/useProfileSetup';
import { Colors } from '@/constants/colors';
import { Spacing, Radius, SCREEN_PADDING } from '@/constants/spacing';
import { Typography } from '@/constants/typography';

export default function ProfileSetupScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    name,
    setName,
    headline,
    setHeadline,
    jobCategory,
    setJobCategory,
    jobCategorySub,
    setJobCategorySub,
    linkId,
    handleLinkIdChange,
    errors,
    linkIdCheck,
    checkingLinkId,
    saving,
    isFormComplete,
    saveProfile,
  } = useProfileSetup();

  // 프로필 저장 처리
  const handleSave = async () => {
    if (!user) return;

    const result = await saveProfile(user.uid);
    if (result.success) {
      router.replace('/(app)/home');
    } else {
      Alert.alert('저장 실패', result.error);
    }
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
        <View style={styles.header}>
          <Text style={styles.title}>프로필 작성</Text>
          <Text style={styles.subtitle}>
            나를 PR할 프로필을 완성해보세요
          </Text>
        </View>

        {/* 이름 입력 */}
        <Input
          label="이름"
          placeholder="홍길동"
          value={name}
          onChangeText={setName}
          error={errors.name}
          maxLength={20}
        />

        {/* 한줄소개 입력 */}
        <Input
          label="한줄소개"
          placeholder="UX에 진심인 디자이너"
          value={headline}
          onChangeText={setHeadline}
          error={errors.headline}
          maxLength={50}
          helperText={`${headline.length}/50`}
        />

        {/* 직군 선택 (최대 2개) */}
        <View style={styles.fieldContainer}>
          <Text style={styles.label}>직군 (최대 2개)</Text>
          <JobCategoryPicker
            primary={jobCategory}
            secondary={jobCategorySub}
            onPrimaryChange={setJobCategory}
            onSecondaryChange={setJobCategorySub}
            errorText={errors.jobCategory}
          />
        </View>

        {/* linkId 입력 */}
        <Input
          label="링크 주소 설정"
          placeholder="영문 소문자 + 숫자 (3~20자)"
          value={linkId}
          onChangeText={handleLinkIdChange}
          helperText="인스타 아이디처럼 나만의 고유 주소예요. (변경 불가)"
          error={errors.linkId}
          maxLength={20}
          autoCapitalize="none"
        />

        {/* linkId 중복 체크 결과 */}
        <View style={styles.linkIdStatus}>
          {checkingLinkId && (
            <View style={styles.statusRow}>
              <ActivityIndicator size="small" color={Colors.textTertiary} />
              <Text style={styles.statusChecking}>확인 중...</Text>
            </View>
          )}
          {!checkingLinkId && linkIdCheck && (
            <Text
              style={[
                styles.statusText,
                linkIdCheck.available
                  ? styles.statusAvailable
                  : styles.statusUnavailable,
              ]}
            >
              {linkIdCheck.message}
            </Text>
          )}
          {linkId.length >= 3 && linkIdCheck?.available && (
            <Text style={styles.linkPreview}>
              preel-643d5.web.app/{linkId}
            </Text>
          )}
        </View>

        {/* 저장 버튼 */}
        <Button
          title="프로필 저장"
          onPress={handleSave}
          loading={saving}
          disabled={!isFormComplete}
          fullWidth
        />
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
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: Spacing.xxxxl,
    paddingBottom: Spacing.xxxxl,
  },
  header: {
    marginBottom: Spacing.xxxl,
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

  // 직군 선택 영역
  fieldContainer: {
    marginBottom: Spacing.lg,
  },
  label: {
    ...Typography.label,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },

  // linkId 상태 표시
  linkIdStatus: {
    marginBottom: Spacing.xxl,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  statusChecking: {
    fontSize: 12,
    color: Colors.textTertiary,
  },
  statusText: {
    fontSize: 12,
  },
  statusAvailable: {
    color: Colors.success,
  },
  statusUnavailable: {
    color: Colors.error,
  },
  linkPreview: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
    marginTop: Spacing.xs,
  },
});
