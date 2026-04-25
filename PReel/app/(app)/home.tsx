import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Alert,
  Modal,
  TouchableOpacity,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Button from '@/components/Button';
import VideoCard from '@/components/VideoCard';
import VideoPlayer from '@/components/VideoPlayer';
import useAuth from '@/hooks/useAuth';
import useVideoUpload, { VideoItem } from '@/hooks/useVideoUpload';
import { Colors } from '@/constants/colors';
import { Spacing, Radius, SCREEN_PADDING } from '@/constants/spacing';
import { Typography } from '@/constants/typography';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { fetchUserVideos, deleteVideo } = useVideoUpload();

  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);

  // 영상 재생 모달 상태
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);

  // 영상 목록 조회
  const loadVideos = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const items = await fetchUserVideos(user.uid);
      setVideos(items);
    } catch {
      // 에러 무시 (빈 목록 표시)
    } finally {
      setLoading(false);
    }
  };

  // 화면 포커스될 때마다 목록 새로고침 (업로드 후 돌아왔을 때)
  useFocusEffect(
    useCallback(() => {
      loadVideos();
    }, [user])
  );

  // 영상 삭제 처리
  const handleDelete = async (videoId: string) => {
    if (!user) return;
    const result = await deleteVideo(user.uid, videoId);
    if (result.success) {
      // 목록에서 즉시 제거
      setVideos((prev) => prev.filter((v) => v.id !== videoId));
    } else {
      Alert.alert('삭제 실패', result.error);
    }
  };

  // 업로드 화면으로 이동
  const goToUpload = () => {
    router.push('/(app)/upload');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* 헤더 */}
      <View style={styles.header}>
        <Text style={styles.logo}>PReel</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity onPress={() => router.push('/(app)/link')} style={styles.headerIcon}>
            <Ionicons name="link-outline" size={22} color={Colors.textSecondary} />
            <Text style={styles.headerIconLabel}>내 링크</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/(app)/settings')} style={styles.headerIcon}>
            <Ionicons name="settings-outline" size={22} color={Colors.textSecondary} />
            <Text style={styles.headerIconLabel}>설정</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 영상 목록 */}
      <FlatList
        data={videos}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <VideoCard
            title={item.title}
            duration={item.duration}
            onPress={() => setPlayingUrl(item.videoUrl)}
            onDelete={() => handleDelete(item.id)}
          />
        )}
        ListHeaderComponent={
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>내 영상</Text>
            <Text style={styles.videoCount}>{videos.length}/3</Text>
          </View>
        }
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>🎬</Text>
              <Text style={styles.emptyTitle}>아직 영상이 없어요</Text>
              <Text style={styles.emptyDesc}>
                나를 PR할 영상을 올려보세요!
              </Text>
            </View>
          ) : null
        }
      />

      {/* 영상 추가 버튼 (3개 미만일 때만) */}
      {videos.length < 3 && (
        <View style={styles.bottomButton}>
          <Button
            title="영상 추가"
            onPress={goToUpload}
            fullWidth
          />
        </View>
      )}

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
  headerIcons: {
    flexDirection: 'row',
    gap: Spacing.xl,
  },
  headerIcon: {
    alignItems: 'center',
    padding: Spacing.xs,
  },
  headerIconLabel: {
    fontSize: 10,
    color: Colors.textTertiary,
    marginTop: 2,
  },

  // 영상 목록
  listContent: {
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: 100,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    marginTop: Spacing.sm,
  },
  sectionTitle: {
    ...Typography.heading,
    color: Colors.textPrimary,
  },
  videoCount: {
    fontSize: 14,
    color: Colors.textSecondary,
  },

  // 빈 상태
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxxxl * 2,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    ...Typography.heading,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  emptyDesc: {
    fontSize: 14,
    color: Colors.textTertiary,
  },

  // 하단 버튼
  bottomButton: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: SCREEN_PADDING,
    paddingBottom: Spacing.xxxl,
    backgroundColor: Colors.background,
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
  // 영상 플레이어 래퍼: flex: 1로 가용 공간 차지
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
