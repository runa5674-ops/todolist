import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';
import { colors, spacing, fontSize, borderRadius, fontFamily } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { getHistory, HistoryItem } from '../services/history';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function HistoryScreen() {
  const { colors: c } = useTheme();
  const { user } = useAuth();
  const navigation = useNavigation<NavigationProp>();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(() => {
    if (!user) return;
    getHistory(user.uid)
      .then(setItems)
      .catch(() => {
        Alert.alert('오류', '히스토리를 불러오지 못했습니다.');
      })
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  // 날짜 포맷
  const formatDate = (timestamp: { toDate?: () => Date } | null | undefined): string => {
    if (!timestamp?.toDate) return '';
    const date = timestamp.toDate();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const hours = date.getHours().toString().padStart(2, '0');
    const mins = date.getMinutes().toString().padStart(2, '0');
    return `${month}/${day} ${hours}:${mins}`;
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: c.background }]}>
        <ActivityIndicator size="large" color={c.primary} />
      </View>
    );
  }

  if (items.length === 0) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: c.background }]}>
        <Text style={styles.emptyIcon}>📋</Text>
        <Text style={[styles.emptyTitle, { color: c.textPrimary }]}>추천 히스토리가 없어요</Text>
        <Text style={[styles.emptyDesc, { color: c.textHint }]}>메뉴 추천을 받으면 여기에 기록됩니다</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={[styles.container, { backgroundColor: c.background }]}
      contentContainerStyle={styles.content}
      data={items}
      keyExtractor={(item) => item.id}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={c.primary} />
      }
      renderItem={({ item }) => (
        <Pressable
          style={({ pressed }) => [styles.card, { backgroundColor: c.surface }, pressed && { opacity: 0.85 }]}
          onPress={() => navigation.navigate('Recipe', { menuName: item.menuName })}
          accessibilityRole="button"
          accessibilityLabel={`${item.menuName} 레시피 보기`}
        >
          <View style={styles.cardHeader}>
            <Text style={[styles.menuName, { color: c.textPrimary }]} numberOfLines={1}>{item.menuName}</Text>
            <View style={[
              styles.matchBadge,
              { backgroundColor: item.matchRate >= 70 ? c.success : c.warning },
            ]}>
              <Text style={styles.matchText}>{item.matchRate}%</Text>
            </View>
          </View>
          <Text style={[styles.description, { color: c.textHint }]} numberOfLines={2}>{item.description}</Text>
          <View style={styles.cardFooter}>
            <Text style={[styles.cookingTime, { color: c.textSecondary }]}>⏱ {item.cookingTime}분</Text>
            <Text style={[styles.date, { color: c.textHint }]}>{formatDate(item.createdAt)}</Text>
          </View>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.base,
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  // 빈 상태
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: spacing.base,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: spacing.base,
  },
  emptyTitle: {
    fontSize: fontSize.title3,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  emptyDesc: {
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.textHint,
  },
  // 카드
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.card,
    padding: spacing.base,
    marginBottom: spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  menuName: {
    fontSize: fontSize.headline,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
    flex: 1,
  },
  matchBadge: {
    borderRadius: borderRadius.tag,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginLeft: spacing.sm,
  },
  matchText: {
    color: colors.textOnPrimary,
    fontSize: fontSize.caption,
    fontFamily: fontFamily.rounded,
  },
  description: {
    fontSize: fontSize.subheadline,
    fontFamily: fontFamily.rounded,
    color: colors.textHint,
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cookingTime: {
    fontSize: fontSize.footnote,
    fontFamily: fontFamily.rounded,
    color: colors.textSecondary,
  },
  date: {
    fontSize: fontSize.footnote,
    fontFamily: fontFamily.rounded,
    color: colors.textHint,
  },
});
