import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { colors, borderRadius, spacing } from '../constants/theme';

// 깜빡이는 스켈레톤 바
function SkeletonBar({ width, height = 14, style }: {
  width: number | string;
  height?: number;
  style?: any;
}) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.bar,
        { width: width as any, height, opacity },
        style,
      ]}
    />
  );
}

// 냉장고 화면용 스켈레톤
export function FridgeSkeleton() {
  return (
    <View style={styles.container}>
      {/* 필터 바 */}
      <View style={styles.filterRow}>
        {[60, 50, 55, 65, 50].map((w, i) => (
          <SkeletonBar key={i} width={w} height={32} style={styles.filterChip} />
        ))}
      </View>
      {/* 재료 카드 */}
      {[1, 2, 3, 4, 5].map((i) => (
        <View key={i} style={styles.card}>
          <View style={styles.cardRow}>
            <SkeletonBar width={32} height={32} style={styles.circle} />
            <View style={styles.cardText}>
              <SkeletonBar width="60%" height={16} />
              <SkeletonBar width="30%" height={12} style={{ marginTop: 6 }} />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

// 추천 결과용 스켈레톤
export function RecommendSkeleton() {
  return (
    <View style={styles.container}>
      {[1, 2, 3].map((i) => (
        <View key={i} style={styles.menuCard}>
          <View style={styles.menuHeader}>
            <SkeletonBar width="55%" height={18} />
            <SkeletonBar width={40} height={20} style={styles.badge} />
          </View>
          <SkeletonBar width="90%" height={14} style={{ marginTop: 10 }} />
          <SkeletonBar width="70%" height={14} style={{ marginTop: 6 }} />
          <View style={styles.metaRow}>
            <SkeletonBar width="25%" height={30} />
            <SkeletonBar width="25%" height={30} />
            <SkeletonBar width="25%" height={30} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.base,
    paddingTop: spacing.sm,
  },
  bar: {
    backgroundColor: colors.surfaceTertiary,
    borderRadius: borderRadius.tag,
  },
  // 필터
  filterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.base,
  },
  filterChip: {
    borderRadius: borderRadius.pill,
  },
  // 카드
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.card,
    padding: spacing.base,
    marginBottom: spacing.sm,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  circle: {
    borderRadius: 16,
    marginRight: spacing.md,
  },
  cardText: {
    flex: 1,
  },
  // 메뉴 카드
  menuCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.card,
    padding: spacing.base,
    marginBottom: spacing.md,
  },
  menuHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    borderRadius: borderRadius.tag,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.base,
    gap: spacing.sm,
  },
});
