import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Share,
  Platform,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/config/firebase';
import useAuth from '@/hooks/useAuth';
import Button from '@/components/Button';
import { Colors } from '@/constants/colors';
import { Spacing, Radius, SCREEN_PADDING, SECTION_GAP } from '@/constants/spacing';

// 유저 프로필 타입 (Firestore users 문서 구조)
type UserProfile = {
  name: string;
  headline: string;
  jobCategory: string;
  linkId: string;
  profileLink: string;
};

export default function LinkScreen() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [toastVisible, setToastVisible] = useState(false);

  // Firestore에서 현재 유저 프로필 조회
  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      try {
        const docSnap = await getDoc(doc(db, 'users', user.uid));
        if (docSnap.exists()) {
          const data = docSnap.data() as UserProfile;
          setProfile(data);
        }
      } catch (error) {
        // 프로필 조회 실패 시 빈 상태로 표시
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user]);

  // 전체 URL 생성 헬퍼
  const getFullUrl = (): string => {
    if (!profile?.profileLink) return '';
    return `https://${profile.profileLink}`;
  };

  // 클립보드에 링크 복사 + 토스트 표시
  const handleCopyLink = async () => {
    const url = getFullUrl();
    if (!url) return;

    await Clipboard.setStringAsync(url);

    // 토스트 표시 후 2초 뒤 자동 숨김
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 2000);
  };

  // OS 기본 공유 시트 호출
  const handleShare = async () => {
    const url = getFullUrl();
    if (!url) return;

    try {
      // iOS는 url 필드 사용, Android는 message에 URL 포함
      if (Platform.OS === 'ios') {
        await Share.share({
          url,
          message: `${profile?.name}의 PR 영상을 확인해보세요!`,
        });
      } else {
        await Share.share({
          message: `${profile?.name}의 PR 영상을 확인해보세요!\n${url}`,
        });
      }
    } catch (error) {
      // 공유 취소 등은 무시
    }
  };

  // 로딩 상태 처리
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.logo}>PReel</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* 헤더 */}
      <View style={styles.header}>
        <Text style={styles.logo}>PReel</Text>
      </View>

      <View style={styles.content}>
        {/* 페이지 제목 */}
        <Text style={styles.title}>내 링크</Text>
        <Text style={styles.subtitle}>
          이 링크를 공유하면 누구나 내 PR 영상을 볼 수 있어요
        </Text>

        {/* 링크 카드 */}
        <View style={styles.linkCard}>
          <View style={styles.linkIconContainer}>
            <Ionicons name="link" size={24} color={Colors.primary} />
          </View>
          <Text style={styles.linkText} numberOfLines={1}>
            {profile?.profileLink ?? '링크 없음'}
          </Text>
        </View>

        {/* 버튼 영역 */}
        <View style={styles.buttonGroup}>
          <Button
            title="링크 복사"
            onPress={handleCopyLink}
            variant="primary"
            fullWidth
          />
          <View style={styles.buttonSpacer} />
          <Button
            title="공유하기"
            onPress={handleShare}
            variant="outline"
            fullWidth
          />
        </View>

        {/* 안내 문구 */}
        <View style={styles.infoBox}>
          <Ionicons
            name="information-circle-outline"
            size={20}
            color={Colors.textTertiary}
          />
          <Text style={styles.infoText}>
            링크를 받은 사람은 앱 설치 없이 웹 브라우저에서 바로 영상을 볼 수 있어요
          </Text>
        </View>
      </View>

      {/* 토스트 메시지 */}
      {toastVisible && (
        <View style={styles.toast}>
          <Ionicons name="checkmark-circle" size={20} color={Colors.textWhite} />
          <Text style={styles.toastText}>링크가 복사되었어요!</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  logo: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.primary,
  },

  // 로딩 상태
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // 본문 영역
  content: {
    flex: 1,
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: SECTION_GAP,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: SECTION_GAP,
    lineHeight: 20,
  },

  // 링크 카드
  linkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    marginBottom: SECTION_GAP,
  },
  linkIconContainer: {
    marginRight: Spacing.md,
  },
  linkText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
  },

  // 버튼 그룹
  buttonGroup: {
    marginBottom: SECTION_GAP,
  },
  buttonSpacer: {
    height: Spacing.md,
  },

  // 안내 박스
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.surface,
    borderRadius: Radius.sm,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: Colors.textTertiary,
    lineHeight: 18,
  },

  // 토스트 메시지
  toast: {
    position: 'absolute',
    bottom: 60,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.textPrimary,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  toastText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textWhite,
  },
});
