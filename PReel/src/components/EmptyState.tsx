import { ReactNode } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { Typography } from '@/constants/typography';

// 빈 상태 화면 공통 컴포넌트
// 왜 컴포넌트로 추출하는지: home, viewer 등 여러 곳에서 비슷한 빈 상태가 필요한데
// 각각 따로 작성하면 톤앤매너가 어긋남 → 한 곳에서 관리해 일관성 보장.
//
// 사용 예:
// <EmptyState emoji="🎬" title="아직 영상이 없어요" description="..." />
// <EmptyState emoji="🎬" title="아직 영상이 없어요" action={<Button .../>} />

type EmptyStateProps = {
  // 큰 이모지 또는 짧은 문자 (예: "🎬", "🔍")
  emoji: string;
  // 핵심 안내 문구
  title: string;
  // 선택: 부가 설명
  description?: string;
  // 선택: 버튼 등 액션 영역 (예: "영상 추가" 버튼)
  action?: ReactNode;
};

export default function EmptyState({
  emoji,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={styles.title}>{title}</Text>
      {description && <Text style={styles.description}>{description}</Text>}
      {action && <View style={styles.actionWrapper}>{action}</View>}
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
  // 큰 이모지 (시각적 앵커 역할)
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
  // 액션 버튼 영역: 본문과 충분히 떨어뜨려 구분
  actionWrapper: {
    marginTop: Spacing.xxl,
    width: '100%',
    maxWidth: 280,
  },
});
