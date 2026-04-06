import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Pressable, Alert, Platform, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase';
import { RootStackParamList } from '../navigation/RootNavigator';
import { colors, spacing, fontSize, borderRadius, fontFamily } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function MyPageScreen() {
  const { colors: c } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const { user, logout } = useAuth();
  const [nicknameModalVisible, setNicknameModalVisible] = useState(false);
  const [newNickname, setNewNickname] = useState(user?.displayName || '');
  const [saving, setSaving] = useState(false);

  const handleSaveNickname = async () => {
    if (!newNickname.trim()) {
      Alert.alert('알림', '닉네임을 입력해주세요.');
      return;
    }
    if (newNickname.trim().length > 20) {
      Alert.alert('알림', '닉네임은 20자 이하로 입력해주세요.');
      return;
    }
    if (!user) return;

    setSaving(true);
    try {
      await updateProfile(user, { displayName: newNickname.trim() });
      await setDoc(doc(db, 'users', user.uid), {
        displayName: newNickname.trim(),
        updatedAt: serverTimestamp(),
      }, { merge: true });
      setNicknameModalVisible(false);
      Alert.alert('완료', '닉네임이 변경되었습니다.');
    } catch {
      Alert.alert('오류', '닉네임 변경에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      if ((globalThis as any).confirm?.('정말 로그아웃 하시겠어요?')) {
        logout();
      }
    } else {
      Alert.alert(
        '로그아웃',
        '정말 로그아웃 하시겠어요?',
        [
          { text: '취소', style: 'cancel' },
          { text: '로그아웃', style: 'destructive', onPress: logout },
        ],
      );
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: c.background }]} edges={['top']}>
      <Text style={[styles.screenTitle, { color: c.textPrimary }]}>마이페이지</Text>

      {/* 프로필 카드 */}
      <Pressable
        style={[styles.profileCard, { backgroundColor: c.surface }]}
        onPress={() => {
          setNewNickname(user?.displayName || '');
          setNicknameModalVisible(true);
        }}
        accessibilityRole="button"
        accessibilityLabel="닉네임 변경"
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(user?.displayName || user?.email)?.[0]?.toUpperCase() || '?'}
          </Text>
        </View>
        <View style={styles.profileInfo}>
          <View style={styles.nameRow}>
            <Text style={[styles.profileName, { color: c.textPrimary }]}>
              {user?.displayName || '닉네임을 설정해주세요'}
            </Text>
            <Text style={[styles.editHint, { color: c.primary }]}>편집</Text>
          </View>
          <Text style={[styles.profileEmail, { color: c.textHint }]}>{user?.email}</Text>
        </View>
      </Pressable>

      {/* 메뉴 리스트 */}
      <View style={[styles.menuCard, { backgroundColor: c.surface }]}>
        <Pressable
          style={({ pressed }) => [styles.menuRow, pressed && { opacity: 0.6 }]}
          onPress={() => navigation.navigate('Preferences')}
          accessibilityRole="button"
          accessibilityLabel="음식 취향 설정으로 이동"
        >
          <Text style={styles.menuIcon}>❤️</Text>
          <Text style={[styles.menuLabel, { color: c.textPrimary }]}>음식 취향 설정</Text>
          <Text style={[styles.menuChevron, { color: c.textHint }]}>›</Text>
        </Pressable>

        <View style={[styles.menuSeparator, { backgroundColor: c.border }]} />

        <Pressable
          style={({ pressed }) => [styles.menuRow, pressed && { opacity: 0.6 }]}
          onPress={() => navigation.navigate('History')}
          accessibilityRole="button"
          accessibilityLabel="추천 히스토리로 이동"
        >
          <Text style={styles.menuIcon}>📋</Text>
          <Text style={[styles.menuLabel, { color: c.textPrimary }]}>추천 히스토리</Text>
          <Text style={[styles.menuChevron, { color: c.textHint }]}>›</Text>
        </Pressable>

        <View style={[styles.menuSeparator, { backgroundColor: c.border }]} />

        <Pressable
          style={({ pressed }) => [styles.menuRow, pressed && { opacity: 0.6 }]}
          onPress={() => Alert.alert('앱 정보', '오늘 뭐 먹지? v1.0.0\n음식 추천 AI 앱')}
          accessibilityRole="button"
          accessibilityLabel="앱 정보 보기"
        >
          <Text style={styles.menuIcon}>ℹ️</Text>
          <Text style={[styles.menuLabel, { color: c.textPrimary }]}>앱 정보</Text>
          <Text style={[styles.menuChevron, { color: c.textHint }]}>›</Text>
        </Pressable>
      </View>

      {/* 로그아웃 */}
      <View style={[styles.menuCard, { backgroundColor: c.surface }]}>
        <Pressable
          style={({ pressed }) => [styles.menuRow, pressed && { opacity: 0.6 }]}
          onPress={handleLogout}
          accessibilityRole="button"
          accessibilityLabel="로그아웃"
        >
          <Text style={styles.menuIcon}>🚪</Text>
          <Text style={[styles.menuLabel, { color: c.error }]}>로그아웃</Text>
        </Pressable>
      </View>
      {/* 닉네임 편집 모달 */}
      <Modal
        visible={nicknameModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setNicknameModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: c.surface }]}>
            <View style={styles.modalHandle} />
            <Text style={[styles.modalTitle, { color: c.textPrimary }]}>닉네임 변경</Text>
            <TextInput
              style={[styles.modalInput, { backgroundColor: c.background, color: c.textPrimary, borderColor: c.border }]}
              placeholder="새 닉네임을 입력해주세요"
              placeholderTextColor={c.textHint}
              value={newNickname}
              onChangeText={setNewNickname}
              maxLength={20}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleSaveNickname}
              accessibilityLabel="새 닉네임 입력"
            />
            <Text style={[styles.charCount, { color: c.textHint }]}>
              {newNickname.length}/20
            </Text>
            <View style={styles.modalButtons}>
              <Pressable
                style={({ pressed }) => [
                  styles.modalCancelButton,
                  { backgroundColor: c.surfaceTertiary },
                  pressed && { opacity: 0.85 },
                ]}
                onPress={() => setNicknameModalVisible(false)}
                accessibilityRole="button"
                accessibilityLabel="취소"
              >
                <Text style={[styles.modalCancelText, { color: c.textPrimary }]}>취소</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  styles.modalSaveButton,
                  pressed && { opacity: 0.85 },
                  saving && { opacity: 0.6 },
                ]}
                onPress={handleSaveNickname}
                disabled={saving}
                accessibilityRole="button"
                accessibilityLabel="저장"
              >
                <Text style={styles.modalSaveText}>{saving ? '저장 중...' : '저장'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  screenTitle: {
    fontSize: fontSize.largeTitle,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
    paddingHorizontal: spacing.base,
    paddingTop: spacing.sm,
    paddingBottom: spacing.base,
    letterSpacing: -0.5,
  },
  // 프로필 카드
  profileCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.card,
    marginHorizontal: spacing.base,
    padding: spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    color: colors.textOnPrimary,
    fontSize: fontSize.title2,
    fontFamily: fontFamily.rounded,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
  },
  profileEmail: {
    fontSize: fontSize.footnote,
    fontFamily: fontFamily.rounded,
    color: colors.textHint,
    marginTop: 2,
  },
  // 메뉴 리스트
  menuCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.card,
    marginHorizontal: spacing.base,
    marginBottom: spacing.md,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    minHeight: 44,
    paddingVertical: 12,
  },
  menuIcon: {
    fontSize: 18,
    marginRight: spacing.md,
  },
  menuLabel: {
    flex: 1,
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
  },
  menuChevron: {
    fontSize: fontSize.title3,
    fontFamily: fontFamily.rounded,
    color: colors.textHint,
  },
  menuSeparator: {
    height: 0.5,
    backgroundColor: colors.border,
    marginLeft: 44,
  },
  // 닉네임 편집
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  editHint: {
    fontSize: fontSize.footnote,
    fontFamily: fontFamily.rounded,
    color: colors.primary,
  },
  // 모달
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  modalSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: borderRadius.modal,
    borderTopRightRadius: borderRadius.modal,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  modalHandle: {
    width: 36,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  modalTitle: {
    fontSize: fontSize.title3,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
    marginBottom: spacing.base,
  },
  modalInput: {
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
  charCount: {
    fontSize: fontSize.caption,
    fontFamily: fontFamily.rounded,
    color: colors.textHint,
    textAlign: 'right',
    marginTop: spacing.xs,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  modalCancelButton: {
    flex: 1,
    backgroundColor: colors.surfaceTertiary,
    borderRadius: borderRadius.card,
    paddingVertical: 14,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
  },
  modalSaveButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.card,
    paddingVertical: 14,
    alignItems: 'center',
  },
  modalSaveText: {
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.textOnPrimary,
  },
});
