import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  ScrollView,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { colors, spacing, fontSize, borderRadius, fontFamily } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import {
  CATEGORIES,
  CategoryKey,
  FridgeItem,
  addIngredient,
  deleteIngredient,
  subscribeIngredients,
} from '../services/fridge';
import AddIngredientModal from '../components/AddIngredientModal';
import { FridgeSkeleton } from '../components/SkeletonLoader';
import { warningHaptic, mediumHaptic } from '../utils/haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// 카테고리 Map (성능 최적화 — 컴포넌트 외부에서 1회만 생성)
const CATEGORY_MAP = new Map(
  CATEGORIES.map((c) => [c.key, { icon: c.icon, label: c.label }])
);
const getCategoryIcon = (key: string) => CATEGORY_MAP.get(key)?.icon ?? '📦';
const getCategoryLabel = (key: string) => CATEGORY_MAP.get(key)?.label ?? '기타';

// 필터 데이터 (전체 + 카테고리)
const FILTER_DATA = [
  { key: 'all' as const, label: '전체', icon: '🗂️' },
  ...CATEGORIES,
];

// 카테고리 필터 바 (외부 정의로 불필요한 리마운트 방지)
function FilterBar({ selectedFilter, onSelect }: {
  selectedFilter: CategoryKey | 'all';
  onSelect: (key: CategoryKey | 'all') => void;
}) {
  const { colors: c } = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.filterList}
      style={styles.filterContainer}
    >
      {FILTER_DATA.map((cat) => {
        const isSelected = selectedFilter === cat.key;
        return (
          <Pressable
            key={cat.key}
            style={[styles.filterChip, { backgroundColor: c.surface }, isSelected && styles.filterChipSelected]}
            onPress={() => onSelect(cat.key)}
            accessibilityRole="button"
            accessibilityLabel={`${cat.label} 필터`}
            accessibilityState={{ selected: isSelected }}
          >
            <Text style={styles.filterIcon}>{cat.icon}</Text>
            <Text style={[styles.filterLabel, { color: c.textPrimary }, isSelected && styles.filterLabelSelected]}>
              {cat.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export default function FridgeScreen() {
  const { colors: c } = useTheme();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<FridgeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<CategoryKey | 'all'>('all');

  // Firestore 실시간 구독
  useEffect(() => {
    if (!user) return;

    const unsubscribe = subscribeIngredients(
      user.uid,
      (ingredients) => {
        setItems(ingredients);
        setLoading(false);
      },
      (error) => {
        console.error('재료 로드 실패:', error);
        if (error.message?.includes('requires an index')) {
          Alert.alert(
            '인덱스 필요',
            'Firebase 콘솔에서 Firestore 복합 인덱스를 생성해야 합니다. 콘솔 로그에서 링크를 확인하세요.',
          );
        }
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [user]);

  // 재료 추가
  const handleAdd = async (name: string, category: CategoryKey) => {
    if (!user) return;
    try {
      await addIngredient(user.uid, name, category);
      mediumHaptic();
    } catch (error) {
      Alert.alert('오류', '재료 추가에 실패했습니다.');
    }
  };

  // 재료 삭제 (웹에서는 window.confirm 사용)
  const handleDelete = async (item: FridgeItem) => {
    warningHaptic();
    const confirmed = await new Promise<boolean>((resolve) => {
      if (Platform.OS === 'web') {
        resolve(typeof globalThis !== 'undefined' && 'confirm' in globalThis
          ? (globalThis as any).confirm(`'${item.name}'을(를) 삭제할까요?`)
          : false);
        return;
      }
      Alert.alert('재료 삭제', `'${item.name}'을(를) 삭제할까요?`, [
        { text: '취소', style: 'cancel', onPress: () => resolve(false) },
        { text: '삭제', style: 'destructive', onPress: () => resolve(true) },
      ]);
    });

    if (!confirmed) return;

    try {
      await deleteIngredient(item.id);
    } catch (error) {
      Alert.alert('오류', '삭제에 실패했습니다.');
    }
  };

  // 카테고리 필터링
  const filteredItems = selectedFilter === 'all'
    ? items
    : items.filter((item) => item.category === selectedFilter);

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: c.background }]}>
        <FridgeSkeleton />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      {/* 카테고리 필터 */}
      <FilterBar selectedFilter={selectedFilter} onSelect={setSelectedFilter} />

      {/* 재료 목록 */}
      {filteredItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🧊</Text>
          <Text style={[styles.emptyTitle, { color: c.textPrimary }]}>
            {selectedFilter === 'all' ? '냉장고가 비어있어요' : `${getCategoryLabel(selectedFilter)} 재료가 없어요`}
          </Text>
          <Text style={[styles.emptyDesc, { color: c.textHint }]}>
            아래 버튼을 눌러 재료를 추가해보세요
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <View style={[styles.ingredientCard, { backgroundColor: c.surface }]}>
              <View style={styles.ingredientRow}>
                <Text style={styles.ingredientIcon}>{getCategoryIcon(item.category)}</Text>
                <View style={styles.ingredientInfo}>
                  <Text style={[styles.ingredientName, { color: c.textPrimary }]}>{item.name}</Text>
                  <Text style={[styles.ingredientCategory, { color: c.textHint }]}>{getCategoryLabel(item.category)}</Text>
                </View>
                <Pressable
                  onPress={() => handleDelete(item)}
                  style={({ pressed }) => [
                    styles.deleteButton,
                    pressed && { opacity: 0.6 },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={`${item.name} 삭제`}
                >
                  <Text style={[styles.deleteText, { color: c.error }]}>삭제</Text>
                </Pressable>
              </View>
            </View>
          )}
        />
      )}

      {/* 재료 추가 버튼 (하단 고정) */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + spacing.sm, backgroundColor: c.background }]}>
        <Pressable
          style={({ pressed }) => [
            styles.addButton,
            pressed && { opacity: 0.85 },
          ]}
          onPress={() => setModalVisible(true)}
          accessibilityRole="button"
          accessibilityLabel="재료 추가"
        >
          <Text style={styles.addButtonText}>+ 재료 추가</Text>
        </Pressable>
      </View>

      {/* 재료 추가 모달 */}
      <AddIngredientModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onAdd={handleAdd}
        initialCategory={selectedFilter !== 'all' ? selectedFilter : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  // 카테고리 필터
  filterContainer: {
    flexGrow: 0,
  },
  filterList: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.pill,
    paddingHorizontal: 12,
    minHeight: 44,
    paddingVertical: 8,
    gap: 4,
  },
  filterChipSelected: {
    backgroundColor: colors.primary,
  },
  filterIcon: {
    fontSize: 14,
  },
  filterLabel: {
    fontSize: fontSize.subheadline,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
  },
  filterLabelSelected: {
    color: colors.textOnPrimary,
  },
  // 빈 상태
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  // 재료 목록
  listContent: {
    paddingHorizontal: spacing.base,
    paddingBottom: 100,
  },
  ingredientCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.card,
    marginBottom: spacing.sm,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.base,
    minHeight: 56,
  },
  ingredientIcon: {
    fontSize: 24,
    marginRight: spacing.md,
  },
  ingredientInfo: {
    flex: 1,
  },
  ingredientName: {
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
  },
  ingredientCategory: {
    fontSize: fontSize.footnote,
    fontFamily: fontFamily.rounded,
    color: colors.textHint,
    marginTop: 2,
  },
  deleteButton: {
    minHeight: 44,
    minWidth: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteText: {
    fontSize: fontSize.subheadline,
    fontFamily: fontFamily.rounded,
    color: colors.error,
  },
  // 하단 추가 버튼
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.lg,
    paddingTop: spacing.sm,
    backgroundColor: colors.background,
  },
  addButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.card,
    paddingVertical: 14,
    alignItems: 'center',
  },
  addButtonText: {
    color: colors.textOnPrimary,
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
  },
});
