import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Platform,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';
import { colors, spacing, fontSize, borderRadius, fontFamily } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { subscribeIngredients, FridgeItem } from '../services/fridge';
import { recommendMenu } from '../services/gemini';
import { saveToHistory } from '../services/history';
import type { MenuRecommendation, Difficulty } from '../types';
import { difficultyLabel } from '../types';
import FadeInView from '../components/FadeInView';
import { lightHaptic, successHaptic } from '../utils/haptics';
import { getErrorMessage } from '../utils/api';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function RecommendScreen() {
  const { colors: c } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();
  const [ingredients, setIngredients] = useState<FridgeItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [recommendations, setRecommendations] = useState<MenuRecommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingIngredients, setLoadingIngredients] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState('추천 중...');

  // 선택된 재료 이름 Set (렌더마다 재계산 방지)
  const selectedNamesSet = useMemo(
    () => new Set(
      ingredients
        .filter((item) => selectedIds.has(item.id))
        .map((item) => item.name)
    ),
    [ingredients, selectedIds],
  );

  // 냉장고 재료 불러오기
  useEffect(() => {
    if (!user) return;
    const unsubscribe = subscribeIngredients(
      user.uid,
      (items) => {
        setIngredients(items);
        setLoadingIngredients(false);
      },
      () => setLoadingIngredients(false),
    );
    return unsubscribe;
  }, [user]);

  // 재료 선택/해제
  const toggleSelect = (id: string) => {
    lightHaptic();
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // 전체 선택/해제
  const toggleAll = () => {
    if (selectedIds.size === ingredients.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(ingredients.map((i) => i.id)));
    }
  };

  // 추천 요청
  const handleRecommend = async () => {
    if (selectedNamesSet.size === 0) {
      const msg = '재료를 1개 이상 선택해주세요.';
      Platform.OS === 'web' ? (globalThis as any).alert?.(msg) : Alert.alert('알림', msg);
      return;
    }

    setLoading(true);
    setError(null);
    setRecommendations([]);
    setLoadingMessage('재료를 분석하고 있어요...');

    // 단계별 메시지 타이머
    const timer1 = setTimeout(() => setLoadingMessage('맛있는 메뉴를 찾고 있어요...'), 2000);
    const timer2 = setTimeout(() => setLoadingMessage('레시피를 정리하고 있어요...'), 5000);

    try {
      const result = await recommendMenu({ ingredients: Array.from(selectedNamesSet) });
      clearTimeout(timer1);
      clearTimeout(timer2);
      setRecommendations(result);
      successHaptic();
      // 히스토리에 자동 저장
      if (user) {
        saveToHistory(user.uid, result).catch(() => {});
      }
    } catch (err: any) {
      clearTimeout(timer1);
      clearTimeout(timer2);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // 난이도 색상
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return colors.success;
      case 'medium': return colors.warning;
      case 'hard': return colors.error;
      default: return colors.textHint;
    }
  };

  if (loadingIngredients) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: c.background }]}>
        <ActivityIndicator size="large" color={c.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: c.background }]} contentContainerStyle={styles.contentContainer}>
      {/* 재료가 없는 경우 */}
      {ingredients.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🧊</Text>
          <Text style={[styles.emptyTitle, { color: c.textPrimary }]}>냉장고가 비어있어요</Text>
          <Text style={[styles.emptyDesc, { color: c.textHint }]}>
            먼저 냉장고 탭에서 재료를 추가해주세요
          </Text>
        </View>
      ) : (
        <>
          {/* 재료 선택 영역 */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: c.textPrimary }]}>재료 선택</Text>
              <Pressable
                onPress={toggleAll}
                style={({ pressed }) => [styles.selectAllButton, pressed && { opacity: 0.6 }]}
                accessibilityRole="button"
              >
                <Text style={[styles.selectAllText, { color: c.primary }]}>
                  {selectedIds.size === ingredients.length ? '전체 해제' : '전체 선택'}
                </Text>
              </Pressable>
            </View>
            <View style={styles.chipContainer}>
              {ingredients.map((item) => {
                const isSelected = selectedIds.has(item.id);
                return (
                  <Pressable
                    key={item.id}
                    style={[styles.chip, { backgroundColor: c.surface, borderColor: c.border }, isSelected && styles.chipSelected]}
                    onPress={() => toggleSelect(item.id)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: isSelected }}
                    accessibilityLabel={item.name}
                  >
                    <Text style={[styles.chipText, { color: c.textPrimary }, isSelected && styles.chipTextSelected]}>
                      {item.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* 추천 버튼 */}
          <Pressable
            style={({ pressed }) => [
              styles.recommendButton,
              pressed && { opacity: 0.85 },
              loading && styles.recommendButtonDisabled,
            ]}
            onPress={handleRecommend}
            disabled={loading}
            accessibilityRole="button"
            accessibilityLabel="AI 메뉴 추천받기"
          >
            {loading ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color={colors.textOnPrimary} />
                <Text style={styles.recommendButtonText}>  {loadingMessage}</Text>
              </View>
            ) : (
              <Text style={styles.recommendButtonText}>
                ✨ AI 메뉴 추천받기 ({selectedIds.size}개 재료)
              </Text>
            )}
          </Pressable>

          {/* 에러 메시지 */}
          {error && (
            <View style={[styles.errorCard, { backgroundColor: c.errorBackground }]}>
              <Text style={[styles.errorText, { color: c.error }]}>{error}</Text>
            </View>
          )}

          {/* 추천 결과 */}
          {recommendations.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: c.textPrimary }]}>추천 메뉴</Text>
              {recommendations.map((menu, index) => (
                <FadeInView key={menu.name} delay={index * 150}>
                <Pressable
                  style={({ pressed }) => [styles.menuCard, { backgroundColor: c.surface }, pressed && { opacity: 0.85 }]}
                  onPress={() => navigation.navigate('Recipe', { menuName: menu.name })}
                  accessibilityRole="button"
                  accessibilityLabel={`${menu.name} 레시피 보기`}
                >
                  <View style={styles.menuHeader}>
                    <Text style={[styles.menuName, { color: c.textPrimary }]}>{menu.name}</Text>
                    <View style={[
                      styles.matchBadge,
                      { backgroundColor: menu.matchRate >= 70 ? c.success : c.warning },
                    ]}>
                      <Text style={styles.matchText}>{menu.matchRate}%</Text>
                    </View>
                  </View>
                  <Text style={[styles.menuDesc, { color: c.textHint }]}>{menu.description}</Text>

                  <View style={[styles.menuMeta, { backgroundColor: c.background }]}>
                    <View style={styles.metaItem}>
                      <Text style={[styles.metaLabel, { color: c.textHint }]}>난이도</Text>
                      <Text style={[styles.metaValue, { color: getDifficultyColor(menu.difficulty) }]}>
                        {difficultyLabel[menu.difficulty as Difficulty] || menu.difficulty}
                      </Text>
                    </View>
                    <View style={[styles.metaDivider, { backgroundColor: c.border }]} />
                    <View style={styles.metaItem}>
                      <Text style={[styles.metaLabel, { color: c.textHint }]}>소요시간</Text>
                      <Text style={[styles.metaValue, { color: c.textPrimary }]}>{menu.cookingTime}분</Text>
                    </View>
                    <View style={[styles.metaDivider, { backgroundColor: c.border }]} />
                    <View style={styles.metaItem}>
                      <Text style={[styles.metaLabel, { color: c.textHint }]}>재료 매칭</Text>
                      <Text style={[styles.metaValue, { color: c.textPrimary }]}>{menu.matchRate}%</Text>
                    </View>
                  </View>

                  {/* 필요 재료 */}
                  <View style={styles.ingredientList}>
                    <Text style={[styles.ingredientLabel, { color: c.textHint }]}>필요 재료:</Text>
                    <View style={styles.ingredientChips}>
                      {menu.ingredients.map((ing, i) => {
                        const isOwned = selectedNamesSet.has(ing);
                        return (
                          <View
                            key={i}
                            style={[styles.ingredientChip, { backgroundColor: c.background }, isOwned && { backgroundColor: c.successBackground }]}
                          >
                            <Text style={[
                              styles.ingredientChipText,
                              { color: c.textHint },
                              isOwned && { color: c.success },
                            ]}>
                              {isOwned ? '✓ ' : ''}{ing}
                            </Text>
                          </View>
                        );
                      })}
                    </View>
                  </View>

                  {/* 레시피 보기 안내 */}
                  <View style={[styles.recipeHint, { borderTopColor: c.border }]}>
                    <Text style={[styles.recipeHintText, { color: c.primary }]}>탭하여 레시피 보기</Text>
                    <Text style={[styles.recipeHintChevron, { color: c.primary }]}>›</Text>
                  </View>
                </Pressable>
                </FadeInView>
              ))}
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    padding: spacing.base,
    paddingBottom: spacing.xxl,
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
    paddingTop: 120,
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
    textAlign: 'center',
  },
  // 섹션
  section: {
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSize.headline,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
  },
  selectAllButton: {
    minHeight: 44,
    minWidth: 44,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  selectAllText: {
    fontSize: fontSize.subheadline,
    fontFamily: fontFamily.rounded,
    color: colors.primary,
  },
  // 재료 칩
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.pill,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 44,
    justifyContent: 'center',
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: fontSize.subheadline,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
  },
  chipTextSelected: {
    color: colors.textOnPrimary,
  },
  // 추천 버튼
  recommendButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.card,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  recommendButtonDisabled: {
    opacity: 0.6,
  },
  recommendButtonText: {
    color: colors.textOnPrimary,
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  // 에러
  errorCard: {
    backgroundColor: colors.errorBackground,
    borderRadius: borderRadius.card,
    padding: spacing.base,
    marginBottom: spacing.lg,
  },
  errorText: {
    color: colors.error,
    fontSize: fontSize.subheadline,
    fontFamily: fontFamily.rounded,
    textAlign: 'center',
  },
  // 메뉴 카드
  menuCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.card,
    padding: spacing.base,
    marginTop: spacing.md,
  },
  menuHeader: {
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
  menuDesc: {
    fontSize: fontSize.subheadline,
    fontFamily: fontFamily.rounded,
    color: colors.textHint,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  // 메타 정보
  menuMeta: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    borderRadius: borderRadius.button,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  metaItem: {
    flex: 1,
    alignItems: 'center',
  },
  metaLabel: {
    fontSize: fontSize.caption,
    fontFamily: fontFamily.rounded,
    color: colors.textHint,
    marginBottom: 2,
  },
  metaValue: {
    fontSize: fontSize.subheadline,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
  },
  metaDivider: {
    width: 0.5,
    backgroundColor: colors.border,
  },
  // 필요 재료
  ingredientList: {
    marginTop: spacing.xs,
  },
  ingredientLabel: {
    fontSize: fontSize.footnote,
    fontFamily: fontFamily.rounded,
    color: colors.textHint,
    marginBottom: spacing.xs,
  },
  ingredientChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  ingredientChip: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.tag,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  ingredientChipOwned: {
    backgroundColor: colors.successBackground,
  },
  ingredientChipText: {
    fontSize: fontSize.caption,
    fontFamily: fontFamily.rounded,
    color: colors.textHint,
  },
  ingredientChipTextOwned: {
    color: colors.success,
  },
  // 레시피 보기 힌트
  recipeHint: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 0.5,
    borderTopColor: colors.border,
  },
  recipeHintText: {
    fontSize: fontSize.subheadline,
    fontFamily: fontFamily.rounded,
    color: colors.primary,
  },
  recipeHintChevron: {
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.primary,
    marginLeft: 4,
  },
});
