import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Modal,
  Platform,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import VideoPlayer from '@/components/VideoPlayer';
import useProfileViewer, { VideoItem } from '@/hooks/useProfileViewer';
import { Colors } from '@/constants/colors';
import { Spacing, Radius, SCREEN_PADDING, CARD_PADDING, Shadows } from '@/constants/spacing';
import { Typography } from '@/constants/typography';

// 웹에서 콘텐츠 최대 너비 (모바일 느낌 유지)
const WEB_MAX_WIDTH = 480;

// 초 → "M:SS" 형식 변환
const formatDuration = (seconds: number): string => {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return `${min}:${sec.toString().padStart(2, '0')}`;
};

export default function ProfileViewerScreen() {
  // 동적 라우트 파라미터에서 linkId 추출
  const { linkId } = useLocalSearchParams<{ linkId: string }>();
  const { profile, videos, loading, notFound } = useProfileViewer(linkId);

  // 영상 재생 모달 상태
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);

  // 웹 브라우저 타이틀 + OG 메타태그 설정
  // 왜 useEffect로 직접 하는지: expo-router/head가 일부 환경에서 동작 불안정
  useEffect(() => {
    if (Platform.OS !== 'web') return;

    if (notFound || !profile) {
      document.title = '페이지를 찾을 수 없습니다 - PReel';
      return;
    }

    // 브라우저 탭 타이틀
    document.title = `${profile.name} - PReel`;

    // OG 메타태그 설정/업데이트 (카카오톡/슬랙 공유 미리보기용)
    const setMeta = (attr: string, key: string, content: string) => {
      let tag = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement;
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attr, key);
        document.head.appendChild(tag);
      }
      tag.content = content;
    };

    const description = `${profile.headline} | ${profile.jobCategory}${profile.jobCategorySub ? ' · ' + profile.jobCategorySub : ''}`;

    setMeta('property', 'og:title', `${profile.name} - PReel`);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:type', 'profile');
    setMeta('property', 'og:site_name', 'PReel');
    setMeta('name', 'description', description);
    setMeta('name', 'twitter:card', 'summary');
    setMeta('name', 'twitter:title', `${profile.name} - PReel`);
    setMeta('name', 'twitter:description', description);
  }, [profile, notFound]);

  // 로딩 상태
  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  // 404 상태
  if (notFound || !profile) {
    return (
      <View style={styles.centerContainer}>
        <View style={styles.notFoundBox}>
          <Text style={styles.notFoundEmoji}>🔍</Text>
          <Text style={styles.notFoundTitle}>페이지를 찾을 수 없습니다</Text>
          <Text style={styles.notFoundDesc}>링크가 올바른지 확인해주세요.</Text>
        </View>
      </View>
    );
  }

  // 정상 상태: 프로필 + 영상 목록
  return (
    <View style={styles.outer}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
      >
        {/* 프로필 헤더 */}
        <View style={styles.profileHeader}>
          <Text style={styles.name}>{profile.name}</Text>
          <Text style={styles.headline}>{profile.headline}</Text>
          {/* 직군 칩: 주 직군은 진한 색, 보조 직군은 테두리만 */}
          <View style={styles.chipRow}>
            <View style={[styles.chip, styles.chipPrimary]}>
              <Text style={styles.chipTextPrimary}>{profile.jobCategory}</Text>
            </View>
            {profile.jobCategorySub ? (
              <View style={[styles.chip, styles.chipSecondary]}>
                <Text style={styles.chipTextSecondary}>{profile.jobCategorySub}</Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.divider} />

        {/* 영상 섹션 */}
        <View style={styles.videoSection}>
          <Text style={styles.sectionTitle}>PR 영상</Text>

          {videos.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>🎬</Text>
              <Text style={styles.emptyTitle}>아직 올라온 영상이 없어요</Text>
            </View>
          ) : (
            videos.map((video) => (
              <ViewerVideoCard
                key={video.id}
                video={video}
                onPress={() => setPlayingUrl(video.videoUrl)}
              />
            ))
          )}
        </View>
      </ScrollView>

      {/* 영상 재생 모달 */}
      <Modal
        visible={playingUrl !== null}
        animationType="fade"
        transparent
        onRequestClose={() => setPlayingUrl(null)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setPlayingUrl(null)}
        >
          <View style={styles.modalContent}>
            <View style={styles.videoWrapper}>
              {playingUrl && <VideoPlayer uri={playingUrl} autoPlay />}
            </View>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setPlayingUrl(null)}
            >
              <Text style={styles.closeText}>닫기</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

// 열람자용 영상 카드 (삭제 버튼 없음)
type ViewerVideoCardProps = {
  video: VideoItem;
  onPress: () => void;
};

function ViewerVideoCard({ video, onPress }: ViewerVideoCardProps) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.thumbnail}>
        {/* 원형 재생 버튼 - Unicode 삼각형 (폰트 로드 이슈 회피) */}
        <View style={styles.playButton}>
          <Text style={styles.playTriangle}>▶</Text>
        </View>
        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>{formatDuration(video.duration)}</Text>
        </View>
      </View>

      <View style={styles.cardInfo}>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {video.title}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

// 웹 전용 스타일 (최대 너비 제한 + 가운데 정렬)
const webWrapperStyle =
  Platform.OS === 'web'
    ? {
        maxWidth: WEB_MAX_WIDTH,
        width: '100%' as const,
        alignSelf: 'center' as const,
      }
    : {};

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    flex: 1,
    backgroundColor: Colors.background,
    ...webWrapperStyle,
  },
  scrollContent: {
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: Spacing.xxxl,
    paddingBottom: Spacing.xxxxl,
  },

  centerContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SCREEN_PADDING,
  },

  // 404 화면
  notFoundBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  notFoundEmoji: {
    fontSize: 56,
    marginBottom: Spacing.lg,
  },
  notFoundTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  notFoundDesc: {
    fontSize: 14,
    color: Colors.textSecondary,
  },

  // 프로필 헤더
  profileHeader: {
    paddingVertical: Spacing.xxl,
    alignItems: 'flex-start',
  },
  name: {
    fontSize: 32,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  headline: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
    lineHeight: 24,
  },
  // 직군 칩 컨테이너 (주/보조 가로 배치)
  chipRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  chip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
  },
  // 주 직군: 진한 배경
  chipPrimary: {
    backgroundColor: Colors.primary,
  },
  chipTextPrimary: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textWhite,
  },
  // 보조 직군: 테두리만
  chipSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  chipTextSecondary: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primary,
  },

  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.lg,
  },

  // 영상 섹션
  videoSection: {
    paddingTop: Spacing.md,
  },
  sectionTitle: {
    ...Typography.heading,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },

  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxxxl,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    ...Typography.body,
    color: Colors.textSecondary,
  },

  // 열람자용 영상 카드
  card: {
    backgroundColor: Colors.background,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
    ...Shadows.sm,
  },
  thumbnail: {
    height: 200,
    backgroundColor: '#1A1A2E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // 원형 재생 버튼 (반투명 흰 배경 + 테두리)
  playButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Unicode 재생 삼각형 (▶)
  // 왜 Unicode 쓰는지: Ionicons 폰트가 웹에서 일부 글리프 로드 안 될 수 있음
  playTriangle: {
    color: Colors.textWhite,
    fontSize: 26,
    marginLeft: 4,
    lineHeight: 26,
  },
  durationBadge: {
    position: 'absolute',
    bottom: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  durationText: {
    color: Colors.textWhite,
    fontSize: 12,
    fontWeight: '600',
  },
  cardInfo: {
    padding: CARD_PADDING,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textPrimary,
    lineHeight: 22,
  },

  // 영상 재생 모달
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  // 모달 콘텐츠: 플레이어 + 닫기 버튼 세로 배치
  modalContent: {
    width: '90%',
    maxWidth: 480,
    height: '80%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoWrapper: {
    width: '100%',
    flex: 1,
  },
  closeButton: {
    alignSelf: 'center',
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.sm,
  },
  closeText: {
    fontSize: 16,
    color: Colors.textWhite,
    fontWeight: '600',
  },
});
