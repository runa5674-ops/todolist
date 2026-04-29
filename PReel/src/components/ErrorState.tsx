import { View, Text, StyleSheet } from 'react-native';
import Button from '@/components/Button';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { Typography } from '@/constants/typography';

// 에러 상태 공통 컴포넌트 (네트워크 오류, 일반 실패 등)
// 왜 EmptyState와 분리하는지: 빈 상태(EmptyState)는 "정상이지만 비어있다"는 의미인 반면,
// 에러 상태(ErrorState)는 "뭔가 잘못됐다"는 의미라 톤앤매너가 달라야 함.
// → 다시 시도 버튼이 핵심 차이점.
//
// 사용 예:
// <ErrorState title="영상을 불러오지 못했어요" onRetry={() => loadVideos()} />

type ErrorStateProps = {
  // 핵심 안내 문구 (예: "영상을 불러오지 못했어요")
  title: string;
  // 선택: 부가 설명 (기본값 사용 시 일반적인 네트워크 오류 안내)
  description?: string;
  // 선택: 다시 시도 버튼 콜백 (없으면 버튼 숨김)
  onRetry?: () => void;
  // 선택: 다시 시도 버튼 라벨 (기본 "다시 시도")
  retryLabel?: string;
  // 선택: 이모지 변경 가능 (기본 ⚠️)
  emoji?: string;
};

export default function ErrorState({
  title,
  description = '잠시 후 다시 시도해주세요.\n문제가 계속되면 네트워크 연결을 확인해주세요.',
  onRetry,
  retryLabel = '다시 시도',
  emoji = '⚠️',
}: ErrorStateProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      {onRetry && (
        <View style={styles.actionWrapper}>
          <Button
            title={retryLabel}
            onPress={onRetry}
            variant="outline"
            fullWidth
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxxxl * 2,
    paddingHorizontal: Spacing.xl,
  },
  emoji: {
    fontSize: 48,
    marginBottom: Spacing.lg,
  },
  title: {
    ...Typography.heading,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  description: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  actionWrapper: {
    marginTop: Spacing.xxl,
    width: '100%',
    maxWidth: 280,
  },
});
