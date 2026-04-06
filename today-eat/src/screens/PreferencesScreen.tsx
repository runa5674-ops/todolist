import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing, fontSize, borderRadius, fontFamily } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import type { FoodPreferences, SpicyLevel } from '../types';
import {
  getPreferences,
  savePreferences,
  DEFAULT_PREFERENCES,
  ALLERGY_OPTIONS,
  DIET_OPTIONS,
} from '../services/preferences';

const SPICY_LABELS = ['안 매움', '조금', '보통', '매움', '아주 매움'];

export default function PreferencesScreen() {
  const { colors: c } = useTheme();
  const { user } = useAuth();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [preferences, setPreferences] = useState<FoodPreferences>(DEFAULT_PREFERENCES);
  const [favoriteInput, setFavoriteInput] = useState('');

  // 취향 불러오기
  useEffect(() => {
    if (!user) return;
    getPreferences(user.uid)
      .then(setPreferences)
      .catch(() => {
        Alert.alert('오류', '취향 정보를 불러오지 못했습니다.');
      })
      .finally(() => setLoading(false));
  }, [user]);

  // 저장
  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await savePreferences(user.uid, preferences);
      const msg = '취향이 저장되었습니다.';
      Platform.OS === 'web' ? (globalThis as any).alert?.(msg) : Alert.alert('완료', msg);
      navigation.goBack();
    } catch {
      Alert.alert('오류', '저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  // 선호 음식 추가
  const addFavorite = () => {
    const name = favoriteInput.trim();
    if (!name) return;
    if (preferences.favorites.includes(name)) return;
    setPreferences((prev) => ({
      ...prev,
      favorites: [...prev.favorites, name],
    }));
    setFavoriteInput('');
  };

  // 선호 음식 삭제
  const removeFavorite = (name: string) => {
    setPreferences((prev) => ({
      ...prev,
      favorites: prev.favorites.filter((f) => f !== name),
    }));
  };

  // 토글 (알레르기, 식이 제한)
  const toggleItem = (field: 'allergies' | 'dietaryRestrictions', item: string) => {
    setPreferences((prev) => {
      const list = prev[field];
      const next = list.includes(item)
        ? list.filter((i) => i !== item)
        : [...list, item];
      return { ...prev, [field]: next };
    });
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: c.background }]}>
        <ActivityIndicator size="large" color={c.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: c.background }]} contentContainerStyle={styles.content}>
      {/* 선호 음식 */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: c.textPrimary }]}>선호 음식</Text>
        <Text style={[styles.sectionDesc, { color: c.textHint }]}>좋아하는 음식을 추가하면 추천에 반영됩니다</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={[styles.input, { backgroundColor: c.surface, color: c.textPrimary, borderColor: c.border }]}
            placeholder="예: 김치찌개, 파스타"
            placeholderTextColor={c.textHint}
            value={favoriteInput}
            onChangeText={setFavoriteInput}
            returnKeyType="done"
            onSubmitEditing={addFavorite}
            accessibilityLabel="선호 음식 입력"
          />
          <Pressable
            style={({ pressed }) => [styles.addButton, pressed && { opacity: 0.85 }]}
            onPress={addFavorite}
            accessibilityRole="button"
          >
            <Text style={styles.addButtonText}>추가</Text>
          </Pressable>
        </View>
        {preferences.favorites.length > 0 && (
          <View style={styles.chipContainer}>
            {preferences.favorites.map((name) => (
              <Pressable
                key={name}
                style={styles.chipRemovable}
                onPress={() => removeFavorite(name)}
                accessibilityRole="button"
                accessibilityLabel={`${name} 삭제`}
              >
                <Text style={styles.chipRemovableText}>{name} ✕</Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      {/* 알레르기 */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: c.textPrimary }]}>알레르기</Text>
        <Text style={[styles.sectionDesc, { color: c.textHint }]}>해당하는 항목을 선택하면 추천에서 제외됩니다</Text>
        <View style={styles.chipContainer}>
          {ALLERGY_OPTIONS.map((item) => {
            const isSelected = preferences.allergies.includes(item);
            return (
              <Pressable
                key={item}
                style={[styles.chip, { backgroundColor: c.surface, borderColor: c.border }, isSelected && styles.chipDanger]}
                onPress={() => toggleItem('allergies', item)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isSelected }}
              >
                <Text style={[styles.chipText, { color: c.textPrimary }, isSelected && styles.chipDangerText]}>
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* 식이 제한 */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: c.textPrimary }]}>식이 제한</Text>
        <View style={styles.chipContainer}>
          {DIET_OPTIONS.map((item) => {
            const isSelected = preferences.dietaryRestrictions.includes(item);
            return (
              <Pressable
                key={item}
                style={[styles.chip, { backgroundColor: c.surface, borderColor: c.border }, isSelected && styles.chipSelected]}
                onPress={() => toggleItem('dietaryRestrictions', item)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isSelected }}
              >
                <Text style={[styles.chipText, { color: c.textPrimary }, isSelected && styles.chipSelectedText]}>
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* 매운맛 레벨 */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: c.textPrimary }]}>매운맛 선호도</Text>
        <View style={styles.spicyContainer}>
          {([1, 2, 3, 4, 5] as SpicyLevel[]).map((level) => {
            const isSelected = preferences.spicyLevel === level;
            return (
              <Pressable
                key={level}
                style={[styles.spicyButton, { backgroundColor: c.surface }, isSelected && { backgroundColor: c.spicyBackground, borderWidth: 0.5, borderColor: c.warning }]}
                onPress={() => setPreferences((prev) => ({ ...prev, spicyLevel: level }))}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`매운맛 ${level}단계: ${SPICY_LABELS[level - 1]}`}
              >
                <Text style={[styles.spicyEmoji, isSelected && styles.spicyEmojiSelected]}>
                  {'🌶️'.repeat(level)}
                </Text>
                <Text style={[styles.spicyLabel, { color: c.textPrimary }, isSelected && { color: c.warning }]}>
                  {SPICY_LABELS[level - 1]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* 저장 버튼 */}
      <Pressable
        style={({ pressed }) => [
          styles.saveButton,
          pressed && { opacity: 0.85 },
          saving && { opacity: 0.6 },
        ]}
        onPress={handleSave}
        disabled={saving}
        accessibilityRole="button"
        accessibilityLabel="취향 저장"
      >
        <Text style={styles.saveButtonText}>
          {saving ? '저장 중...' : '저장하기'}
        </Text>
      </Pressable>
    </ScrollView>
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
  },
  // 섹션
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: fontSize.headline,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  sectionDesc: {
    fontSize: fontSize.footnote,
    fontFamily: fontFamily.rounded,
    color: colors.textHint,
    marginBottom: spacing.md,
  },
  // 입력
  inputRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.button,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  addButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.button,
    paddingHorizontal: 16,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: colors.textOnPrimary,
    fontSize: fontSize.subheadline,
    fontFamily: fontFamily.rounded,
  },
  // 칩
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  chip: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipDanger: {
    backgroundColor: colors.error,
    borderColor: colors.error,
  },
  chipText: {
    fontSize: fontSize.subheadline,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
  },
  chipSelectedText: {
    color: colors.textOnPrimary,
  },
  chipDangerText: {
    color: colors.textOnPrimary,
  },
  chipRemovable: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipRemovableText: {
    color: colors.textOnPrimary,
    fontSize: fontSize.subheadline,
    fontFamily: fontFamily.rounded,
  },
  // 매운맛
  spicyContainer: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  spicyButton: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.card,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
  },
  spicyButtonSelected: {
    backgroundColor: colors.spicyBackground,
    borderWidth: 0.5,
    borderColor: colors.warning,
  },
  spicyEmoji: {
    fontSize: 14,
    marginRight: spacing.md,
    minWidth: 80,
  },
  spicyEmojiSelected: {
    fontSize: 16,
  },
  spicyLabel: {
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
  },
  spicyLabelSelected: {
    color: colors.warning,
  },
  // 저장 버튼
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.card,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  saveButtonText: {
    color: colors.textOnPrimary,
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
  },
});
