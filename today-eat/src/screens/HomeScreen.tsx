import React from 'react';
import { View, Text, Image, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { TabParamList } from '../navigation/RootNavigator';
import { colors, spacing, fontSize, borderRadius, fontWeight, fontFamily } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import FridgeIcon from '../components/FridgeIcon';

type Navigation = BottomTabNavigationProp<TabParamList>;

export default function HomeScreen() {
  const navigation = useNavigation<Navigation>();
  const { user } = useAuth();
  const { colors: c, isDark } = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: c.surface }]}>
      {/* 상단 헤더 */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: c.textHint }]}>안녕하세요,</Text>
          <Text style={[styles.userName, { color: c.textPrimary }]} numberOfLines={1}>
            {user?.displayName || user?.email?.split('@')[0]}님
          </Text>
        </View>
      </View>

      <View style={styles.content}>
        {/* 로고 영역 */}
        <View style={styles.logoArea}>
          <Image source={require('../../assets/icon.png')} style={styles.logoImage} accessibilityRole="header" accessibilityLabel="오늘 뭐 먹지?" />
          <Text style={[styles.subtitle, { color: c.textHint }]}>
            재료를 입력하고 AI 추천을 받아보세요
          </Text>
        </View>

        {/* 메뉴 카드 */}
        <View style={styles.cardArea}>
          {/* 메뉴 추천 카드 (Primary) */}
          <Pressable
            style={({ pressed }) => [
              styles.card,
              { backgroundColor: c.surface },
              styles.primaryCard,
              pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
            ]}
            onPress={() => navigation.navigate('Recommend')}
            accessibilityRole="button"
            accessibilityLabel="메뉴 추천받기 화면으로 이동"
          >
            <Text style={styles.cardIcon}>✨</Text>
            <View style={styles.cardTextArea}>
              <Text style={styles.primaryCardTitle}>메뉴 추천받기</Text>
              <Text style={styles.primaryCardDesc}>AI가 맞춤 메뉴를 추천해드려요</Text>
            </View>
            <Text style={styles.primaryChevron}>›</Text>
          </Pressable>

          {/* 내 냉장고 카드 */}
          <Pressable
            style={({ pressed }) => [
              styles.card,
              { backgroundColor: c.surface },
              pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
            ]}
            onPress={() => navigation.navigate('Fridge')}
            accessibilityRole="button"
            accessibilityLabel="내 냉장고 관리 화면으로 이동"
          >
            <View style={styles.cardIcon}><FridgeIcon size={32} color={c.textPrimary} /></View>
            <View style={styles.cardTextArea}>
              <Text style={[styles.cardTitle, { color: c.textPrimary }]}>내 냉장고</Text>
              <Text style={[styles.cardDesc, { color: c.textHint }]}>보유 재료를 관리해보세요</Text>
            </View>
            <Text style={[styles.secondaryChevron, { color: c.textHint }]}>›</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,  // 올 화이트
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  greeting: {
    fontSize: fontSize.subheadline,
    fontFamily: fontFamily.rounded,
    color: colors.textHint,
  },
  userName: {
    fontSize: fontSize.title3,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.base,
  },
  logoArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    fontSize: 56,
    marginBottom: spacing.base,
  },
  logoImage: {
    width: 200,
    height: 200,
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: 36,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
    letterSpacing: -0.3,
    lineHeight: 44,
  },
  subtitle: {
    fontSize: fontSize.callout,
    fontFamily: fontFamily.rounded,
    color: colors.textHint,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 24,
  },
  cardArea: {
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.card,
    padding: spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 72,
  },
  primaryCard: {
    backgroundColor: colors.primary,
  },
  cardIcon: {
    fontSize: 32,
    marginRight: spacing.md,
  },
  cardTextArea: {
    flex: 1,
  },
  primaryCardTitle: {
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.textOnPrimary,
    marginBottom: 2,
  },
  primaryCardDesc: {
    fontSize: fontSize.subheadline,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  cardTitle: {
    fontSize: fontSize.body,
    fontFamily: fontFamily.rounded,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  cardDesc: {
    fontSize: fontSize.subheadline,
    color: colors.textHint,
  },
  primaryChevron: {
    fontSize: fontSize.title2,
    color: 'rgba(255, 255, 255, 0.6)',
    marginLeft: spacing.sm,
  },
  secondaryChevron: {
    fontSize: fontSize.title2,
    color: colors.textHint,
    marginLeft: spacing.sm,
  },
});
