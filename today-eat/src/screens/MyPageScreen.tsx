import React from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';
import { colors, spacing, fontSize, borderRadius, fontFamily } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function MyPageScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      '로그아웃',
      '정말 로그아웃 하시겠어요?',
      [
        { text: '취소', style: 'cancel' },
        { text: '로그아웃', style: 'destructive', onPress: logout },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.screenTitle}>마이페이지</Text>

      {/* 프로필 카드 */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user?.email?.[0]?.toUpperCase() || '?'}
          </Text>
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>
            {user?.email?.split('@')[0]}
          </Text>
          <Text style={styles.profileEmail}>{user?.email}</Text>
        </View>
      </View>

      {/* 메뉴 리스트 */}
      <View style={styles.menuCard}>
        <Pressable
          style={({ pressed }) => [styles.menuRow, pressed && { opacity: 0.6 }]}
          onPress={() => navigation.navigate('Preferences')}
          accessibilityRole="button"
          accessibilityLabel="음식 취향 설정으로 이동"
        >
          <Text style={styles.menuIcon}>❤️</Text>
          <Text style={styles.menuLabel}>음식 취향 설정</Text>
          <Text style={styles.menuChevron}>›</Text>
        </Pressable>

        <View style={styles.menuSeparator} />

        <Pressable
          style={({ pressed }) => [styles.menuRow, pressed && { opacity: 0.6 }]}
          onPress={() => navigation.navigate('History')}
          accessibilityRole="button"
          accessibilityLabel="추천 히스토리로 이동"
        >
          <Text style={styles.menuIcon}>📋</Text>
          <Text style={styles.menuLabel}>추천 히스토리</Text>
          <Text style={styles.menuChevron}>›</Text>
        </Pressable>

        <View style={styles.menuSeparator} />

        <Pressable
          style={({ pressed }) => [styles.menuRow, pressed && { opacity: 0.6 }]}
          onPress={() => Alert.alert('앱 정보', '오늘 뭐 먹지? v1.0.0\n음식 추천 AI 앱')}
          accessibilityRole="button"
          accessibilityLabel="앱 정보 보기"
        >
          <Text style={styles.menuIcon}>ℹ️</Text>
          <Text style={styles.menuLabel}>앱 정보</Text>
          <Text style={styles.menuChevron}>›</Text>
        </Pressable>
      </View>

      {/* 로그아웃 */}
      <View style={styles.menuCard}>
        <Pressable
          style={({ pressed }) => [styles.menuRow, pressed && { opacity: 0.6 }]}
          onPress={handleLogout}
          accessibilityRole="button"
          accessibilityLabel="로그아웃"
        >
          <Text style={styles.menuIcon}>🚪</Text>
          <Text style={[styles.menuLabel, { color: colors.error }]}>로그아웃</Text>
        </Pressable>
      </View>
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
});
