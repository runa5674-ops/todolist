import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Modal,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { colors, fontSize, spacing, borderRadius, fontFamily } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { CATEGORIES, CategoryKey } from '../services/fridge';

interface Props {
  visible: boolean;
  onClose: () => void;
  onAdd: (name: string, category: CategoryKey) => Promise<void> | void;
  initialCategory?: CategoryKey;
}

export default function AddIngredientModal({ visible, onClose, onAdd, initialCategory }: Props) {
  const { colors: c, isDark } = useTheme();
  const [name, setName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>(initialCategory ?? 'vegetable');
  const [adding, setAdding] = useState(false);

  // 모달이 열릴 때 현재 필터 카테고리로 초기화
  React.useEffect(() => {
    if (visible && initialCategory) {
      setSelectedCategory(initialCategory);
    }
  }, [visible, initialCategory]);

  const handleAdd = async () => {
    if (!name.trim()) {
      Alert.alert('알림', '재료 이름을 입력해주세요.');
      return;
    }
    setAdding(true);
    try {
      await onAdd(name.trim(), selectedCategory);
      setName('');
      setSelectedCategory(initialCategory ?? 'vegetable');
      onClose();
    } catch {
      Alert.alert('오류', '재료 추가에 실패했습니다.');
    } finally {
      setAdding(false);
    }
  };

  const handleClose = () => {
    setName('');
    setSelectedCategory(initialCategory ?? 'vegetable');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={[styles.sheet, { backgroundColor: c.surface }]}>
          {/* 핸들바 */}
          <View style={[styles.handle, { backgroundColor: c.border }]} />

          {/* 헤더 */}
          <View style={styles.header}>
            <Pressable
              onPress={handleClose}
              style={({ pressed }) => [styles.headerButton, pressed && { opacity: 0.6 }]}
              accessibilityRole="button"
              accessibilityLabel="닫기"
            >
              <Text style={[styles.cancelText, { color: c.textHint }]}>취소</Text>
            </Pressable>
            <Text style={[styles.headerTitle, { color: c.textPrimary }]}>재료 추가</Text>
            <Pressable
              onPress={handleAdd}
              style={({ pressed }) => [styles.headerButton, pressed && { opacity: 0.6 }]}
              accessibilityRole="button"
              accessibilityLabel="추가"
            >
              <Text style={[styles.addText, { color: c.primary }]}>추가</Text>
            </Pressable>
          </View>

          {/* 재료 이름 입력 */}
          <View style={styles.inputSection}>
            <Text style={[styles.label, { color: c.textHint }]}>재료 이름</Text>
            <TextInput
              style={[styles.input, { backgroundColor: c.background, color: c.textPrimary, borderColor: c.border }]}
              placeholder="예: 양파, 계란, 고추장"
              placeholderTextColor={c.textHint}
              value={name}
              onChangeText={setName}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleAdd}
              accessibilityLabel="재료 이름 입력"
            />
          </View>

          {/* 카테고리 선택 */}
          <View style={styles.categorySection}>
            <Text style={[styles.label, { color: c.textHint }]}>카테고리</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryList}
            >
              {CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat.key;
                return (
                  <Pressable
                    key={cat.key}
                    style={[
                      styles.categoryChip,
                      { backgroundColor: c.background },
                      isSelected && styles.categoryChipSelected,
                    ]}
                    onPress={() => setSelectedCategory(cat.key)}
                    accessibilityRole="button"
                    accessibilityLabel={`${cat.label} 카테고리 선택`}
                    accessibilityState={{ selected: isSelected }}
                  >
                    <Text style={styles.categoryIcon}>{cat.icon}</Text>
                    <Text style={[
                      styles.categoryLabel,
                      { color: c.textPrimary },
                      isSelected && styles.categoryLabelSelected,
                    ]}>
                      {cat.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: borderRadius.modal,
    borderTopRightRadius: borderRadius.modal,
    paddingBottom: spacing.xxl,
  },
  handle: {
    width: 36,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginTop: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
  },
  headerButton: {
    minHeight: 44,
    minWidth: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
  },
  cancelText: {
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.textHint,
  },
  addText: {
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.primary,
  },
  inputSection: {
    paddingHorizontal: spacing.base,
    marginTop: spacing.sm,
  },
  label: {
    fontSize: fontSize.footnote,
    fontFamily: fontFamily.rounded,
    color: colors.textHint,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  input: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.button,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  categorySection: {
    marginTop: spacing.lg,
    paddingHorizontal: spacing.base,
  },
  categoryList: {
    gap: spacing.sm,
    paddingRight: spacing.base,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: borderRadius.pill,
    paddingHorizontal: 14,
    paddingVertical: spacing.sm,
    minHeight: 44,
    gap: 6,
  },
  categoryChipSelected: {
    backgroundColor: colors.primary,
  },
  categoryIcon: {
    fontSize: 16,
  },
  categoryLabel: {
    fontSize: fontSize.subheadline,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
  },
  categoryLabelSelected: {
    color: colors.textOnPrimary,
  },
});
