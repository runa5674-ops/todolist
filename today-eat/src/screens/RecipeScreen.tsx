import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';
import { colors, spacing, fontSize, borderRadius, fontFamily } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { getRecipe } from '../services/gemini';
import type { Recipe } from '../types';
import FadeInView from '../components/FadeInView';
import { getErrorMessage } from '../utils/api';

type RecipeRouteProp = RouteProp<RootStackParamList, 'Recipe'>;

export default function RecipeScreen() {
  const { colors: c, isDark } = useTheme();
  const route = useRoute<RecipeRouteProp>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { menuName } = route.params;

  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRecipe = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getRecipe({ menuName, servings: 2 });
      setRecipe(result);
    } catch (err: any) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [menuName]);

  useEffect(() => {
    loadRecipe();
  }, [loadRecipe]);

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: c.background }]}>
        <ActivityIndicator size="large" color={c.primary} />
        <Text style={[styles.loadingText, { color: c.textHint }]}>레시피를 준비하고 있어요...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: c.background }]}>
        <Text style={styles.errorIcon}>😥</Text>
        <Text style={[styles.errorTitle, { color: c.textPrimary }]}>{error}</Text>
        <Pressable
          style={({ pressed }) => [styles.retryButton, pressed && { opacity: 0.85 }]}
          onPress={loadRecipe}
          accessibilityRole="button"
          accessibilityLabel="다시 시도"
        >
          <Text style={styles.retryButtonText}>다시 시도</Text>
        </Pressable>
      </View>
    );
  }

  if (!recipe) return null;

  return (
    <ScrollView style={[styles.container, { backgroundColor: c.background }]} contentContainerStyle={styles.content}>
      {/* 메뉴 이름 + 인분 */}
      <FadeInView delay={0}>
      <View style={styles.headerSection}>
        <Text style={[styles.menuName, { color: c.textPrimary }]}>{recipe.menuName}</Text>
        <View style={styles.servingsBadge}>
          <Text style={styles.servingsText}>{recipe.servings}인분</Text>
        </View>
      </View>
      </FadeInView>

      {/* 영양 정보 */}
      {recipe.nutritionInfo && (
        <FadeInView delay={100}>
        <View style={[styles.nutritionCard, { backgroundColor: c.surface }]}>
          <Text style={[styles.sectionTitle, { color: c.textPrimary }]}>영양 정보 (추정)</Text>
          <View style={styles.nutritionGrid}>
            <NutritionItem label="칼로리" value={`${recipe.nutritionInfo.calories}`} unit="kcal" color={c.error} />
            <NutritionItem label="단백질" value={`${recipe.nutritionInfo.protein}`} unit="g" color={c.primary} />
            <NutritionItem label="탄수화물" value={`${recipe.nutritionInfo.carbs}`} unit="g" color={c.warning} />
            <NutritionItem label="지방" value={`${recipe.nutritionInfo.fat}`} unit="g" color={c.purple} />
          </View>
        </View>
        </FadeInView>
      )}

      {/* 재료 */}
      <FadeInView delay={200}>
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: c.textPrimary }]}>재료</Text>
        <View style={[styles.ingredientCard, { backgroundColor: c.surface }]}>
          {recipe.ingredients.map((ing, i) => (
            <View key={i} style={[styles.ingredientRow, i < recipe.ingredients.length - 1 && [styles.ingredientRowBorder, { borderBottomColor: c.border }]]}>
              <Text style={[styles.ingredientName, { color: c.textPrimary }]}>{ing.name}</Text>
              <Text style={[styles.ingredientAmount, { color: c.textHint }]}>{ing.amount}</Text>
              {ing.substitute && (
                <Text style={[styles.substituteText, { color: c.primary }]}>대체: {ing.substitute}</Text>
              )}
            </View>
          ))}
        </View>
      </View>
      </FadeInView>

      {/* 조리 순서 */}
      <FadeInView delay={300}>
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: c.textPrimary }]}>조리 순서</Text>
        {recipe.steps.map((step, i) => (
          <View key={i} style={[styles.stepCard, { backgroundColor: c.surface }]}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>{i + 1}</Text>
            </View>
            <Text style={[styles.stepText, { color: c.textPrimary }]}>{step}</Text>
          </View>
        ))}
      </View>
      </FadeInView>

      {/* 요리 팁 */}
      {recipe.tips && recipe.tips.length > 0 && (
        <FadeInView delay={400}>
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: c.textPrimary }]}>요리 팁</Text>
          <View style={[styles.tipCard, { backgroundColor: c.warningBackground }]}>
            {recipe.tips.map((tip, i) => (
              <View key={i} style={styles.tipRow}>
                <Text style={styles.tipIcon}>💡</Text>
                <Text style={[styles.tipText, { color: c.textPrimary }]}>{tip}</Text>
              </View>
            ))}
          </View>
        </View>
        </FadeInView>
      )}
    </ScrollView>
  );
}

// 영양 정보 아이템 컴포넌트
function NutritionItem({ label, value, unit, color }: {
  label: string;
  value: string;
  unit: string;
  color: string;
}) {
  const { colors: c } = useTheme();
  return (
    <View style={styles.nutritionItem} accessible accessibilityLabel={`${label} ${value}${unit}`}>
      <Text style={[styles.nutritionValue, { color }]}>{value}</Text>
      <Text style={[styles.nutritionUnit, { color: c.textHint }]}>{unit}</Text>
      <Text style={[styles.nutritionLabel, { color: c.textSecondary }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.base,
    paddingBottom: spacing.xxxl,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: spacing.base,
  },
  loadingText: {
    marginTop: spacing.base,
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.textHint,
  },
  // 에러
  errorIcon: {
    fontSize: 48,
    marginBottom: spacing.base,
  },
  errorTitle: {
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  retryButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.card,
    paddingVertical: 14,
    paddingHorizontal: 32,
  },
  retryButtonText: {
    color: colors.textOnPrimary,
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
  },
  // 헤더
  headerSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  menuName: {
    fontSize: fontSize.title1,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
    flex: 1,
    letterSpacing: -0.5,
  },
  servingsBadge: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginLeft: spacing.sm,
  },
  servingsText: {
    color: colors.textOnPrimary,
    fontSize: fontSize.footnote,
    fontFamily: fontFamily.rounded,
  },
  // 영양 정보
  nutritionCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.card,
    padding: spacing.base,
    marginBottom: spacing.lg,
  },
  nutritionGrid: {
    flexDirection: 'row',
    marginTop: spacing.md,
  },
  nutritionItem: {
    flex: 1,
    alignItems: 'center',
  },
  nutritionValue: {
    fontSize: fontSize.title2,
    fontFamily: fontFamily.rounded,
  },
  nutritionUnit: {
    fontSize: fontSize.caption,
    fontFamily: fontFamily.rounded,
    color: colors.textHint,
    marginTop: 1,
  },
  nutritionLabel: {
    fontSize: fontSize.caption,
    fontFamily: fontFamily.rounded,
    color: colors.textSecondary,
    marginTop: 4,
  },
  // 섹션
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: fontSize.headline,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  // 재료
  ingredientCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.card,
    overflow: 'hidden',
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.base,
    paddingVertical: 12,
    minHeight: 44,
  },
  ingredientRowBorder: {
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  ingredientName: {
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
    flex: 1,
  },
  ingredientAmount: {
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.textHint,
  },
  substituteText: {
    fontSize: fontSize.footnote,
    fontFamily: fontFamily.rounded,
    color: colors.primary,
    width: '100%',
    marginTop: 4,
  },
  // 조리 순서
  stepCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.card,
    padding: spacing.base,
    marginBottom: spacing.sm,
    alignItems: 'flex-start',
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
    marginTop: 2,
  },
  stepNumberText: {
    color: colors.textOnPrimary,
    fontSize: fontSize.footnote,
    fontFamily: fontFamily.rounded,
  },
  stepText: {
    flex: 1,
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
    lineHeight: 24,
  },
  // 요리 팁
  tipCard: {
    backgroundColor: colors.warningBackground,
    borderRadius: borderRadius.card,
    padding: spacing.base,
    gap: spacing.md,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  tipIcon: {
    fontSize: 16,
    marginRight: spacing.sm,
    marginTop: 2,
  },
  tipText: {
    flex: 1,
    fontSize: fontSize.subheadline,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
    lineHeight: 22,
  },
});
