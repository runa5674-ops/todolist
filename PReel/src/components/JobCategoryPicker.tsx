import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { JOB_CATEGORIES, JobCategory } from '@/hooks/useProfileSetup';
import { Colors } from '@/constants/colors';
import { Spacing, Radius } from '@/constants/spacing';

type JobCategoryPickerProps = {
  primary: JobCategory | '';
  secondary: JobCategory | '';
  onPrimaryChange: (value: JobCategory | '') => void;
  onSecondaryChange: (value: JobCategory | '') => void;
  errorText?: string;
};

// 주 직군 + 보조 직군 (최대 2개) 선택 컴포넌트
// 재사용: profile-setup.tsx, settings.tsx 양쪽에서 사용
export default function JobCategoryPicker({
  primary,
  secondary,
  onPrimaryChange,
  onSecondaryChange,
  errorText,
}: JobCategoryPickerProps) {
  // 직군 칩 탭 시 주/보조 토글 로직
  // 왜 이렇게 동작하는지:
  // - 주 직군부터 먼저 채우고, 그 다음에 보조
  // - 주를 해제하면 보조가 주로 승격 (자연스러운 대체)
  const handleTap = (category: JobCategory) => {
    if (primary === category) {
      // 주 직군 해제 → 보조를 주로 승격
      onPrimaryChange(secondary);
      onSecondaryChange('');
      return;
    }
    if (secondary === category) {
      // 보조 직군 해제
      onSecondaryChange('');
      return;
    }
    if (!primary) {
      // 주 직군이 비어있으면 주로 설정
      onPrimaryChange(category);
      return;
    }
    if (!secondary) {
      // 주는 있지만 보조가 비어있으면 보조로 설정
      onSecondaryChange(category);
      return;
    }
    // 둘 다 선택된 상태 → 무시 (사용자가 먼저 해제해야 함)
  };

  return (
    <View>
      <View style={styles.row}>
        {JOB_CATEGORIES.map((category) => {
          const isPrimary = primary === category;
          const isSecondary = secondary === category;

          return (
            <TouchableOpacity
              key={category}
              style={[
                styles.chip,
                isPrimary && styles.chipPrimary,
                isSecondary && styles.chipSecondary,
              ]}
              onPress={() => handleTap(category)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.chipText,
                  isPrimary && styles.chipTextPrimary,
                  isSecondary && styles.chipTextSecondary,
                ]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* 선택 상태 안내: 주/보조를 별도 줄로 분리해서 구분 명확히 */}
      {primary ? (
        <View style={styles.summary}>
          <Text style={styles.summaryLine}>
            <Text style={styles.summaryLabelPrimary}>● 주 직군 </Text>
            <Text style={styles.summaryValue}>{primary}</Text>
          </Text>
          {secondary ? (
            <Text style={styles.summaryLine}>
              <Text style={styles.summaryLabelSecondary}>○ 보조 직군 </Text>
              <Text style={styles.summaryValue}>{secondary}</Text>
            </Text>
          ) : null}
        </View>
      ) : (
        <Text style={styles.helper}>주 직군을 먼저 선택해주세요 (최대 2개)</Text>
      )}

      {/* 에러 메시지 */}
      {errorText && <Text style={styles.error}>{errorText}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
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
  chipPrimary: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipSecondary: {
    backgroundColor: 'transparent',
    borderColor: Colors.primary,
    borderWidth: 2,
  },
  chipText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  chipTextPrimary: {
    color: Colors.textWhite,
    fontWeight: '600',
  },
  chipTextSecondary: {
    color: Colors.primary,
    fontWeight: '600',
  },
  helper: {
    fontSize: 12,
    color: Colors.textTertiary,
    marginTop: Spacing.sm,
  },
  // 선택 요약 영역
  summary: {
    marginTop: Spacing.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: 8,
    gap: 4,
  },
  summaryLine: {
    fontSize: 13,
  },
  summaryLabelPrimary: {
    color: Colors.primary,
    fontWeight: '700',
  },
  summaryLabelSecondary: {
    color: Colors.primary,
    fontWeight: '600',
  },
  summaryValue: {
    color: Colors.textPrimary,
    fontWeight: '500',
  },
  error: {
    fontSize: 12,
    color: Colors.error,
    marginTop: Spacing.xs,
  },
});
