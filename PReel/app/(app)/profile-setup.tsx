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
import useAuth from '@/hooks/useAuth';
import useProfileSetup, {
  JOB_CATEGORIES,
  JobCategory,
} from '@/hooks/useProfileSetup';
import { Colors } from '@/constants/colors';
import { Spacing, Radius, SCREEN_PADDING } from '@/constants/spacing';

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

        {/* 직군 선택 */}
        <View style={styles.fieldContainer}>
          <Text style={styles.label}>직군</Text>
          <View style={styles.chipContainer}>
            {JOB_CATEGORIES.map((category) => (
              <TouchableOpacity
                key={category}
                style={[
                  styles.chip,
                  jobCategory === category && styles.chipSelected,
                ]}
                onPress={() => setJobCategory(category)}
              >
                <Text
                  style={[
                    styles.chipText,
                    jobCategory === category && styles.chipTextSelected,
                  ]}
                >
                  {category}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          {errors.jobCategory && (
            <Text style={styles.errorText}>{errors.jobCategory}</Text>
          )}
        </View>

        {/* linkId 입력 */}
        <Input
          label="나만의 링크"
          placeholder="영문 소문자 + 숫자 (3~20자)"
          value={linkId}
          onChangeText={handleLinkIdChange}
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
              preel.app/{linkId}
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
    fontSize: 28,
    fontWeight: '700',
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
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  chipTextSelected: {
    color: Colors.textWhite,
    fontWeight: '600',
  },
  errorText: {
    fontSize: 12,
    color: Colors.error,
    marginTop: Spacing.xs,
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
