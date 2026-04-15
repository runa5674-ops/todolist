import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Video, ResizeMode } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import Button from '@/components/Button';
import Input from '@/components/Input';
import useAuth from '@/hooks/useAuth';
import useVideoUpload, { VideoPickResult } from '@/hooks/useVideoUpload';
import { Colors } from '@/constants/colors';
import { Spacing, Radius, SCREEN_PADDING } from '@/constants/spacing';

export default function UploadScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    pickVideoFromGallery,
    recordVideo,
    validateVideo,
    uploadVideo,
    uploading,
    progress,
    fetchUserVideos,
  } = useVideoUpload();

  const [selectedVideo, setSelectedVideo] = useState<VideoPickResult | null>(null);
  const [title, setTitle] = useState('');
  const [titleError, setTitleError] = useState('');

  // 갤러리에서 선택
  const handlePickGallery = async () => {
    if (!user) return;

    const result = await pickVideoFromGallery();
    if (!result) return;

    // 현재 영상 개수 조회 후 유효성 검사
    const videos = await fetchUserVideos(user.uid);
    const validation = validateVideo(result.duration, result.fileSize, videos.length);
    if (!validation.valid) {
      Alert.alert('업로드 불가', validation.message);
      return;
    }

    setSelectedVideo(result);
  };

  // 카메라 촬영
  const handleRecord = async () => {
    if (!user) return;

    const result = await recordVideo();
    if (!result) return;

    const videos = await fetchUserVideos(user.uid);
    const validation = validateVideo(result.duration, result.fileSize, videos.length);
    if (!validation.valid) {
      Alert.alert('업로드 불가', validation.message);
      return;
    }

    setSelectedVideo(result);
  };

  // 업로드 실행
  const handleUpload = async () => {
    if (!user || !selectedVideo) return;

    // 제목 검사
    if (!title.trim()) {
      setTitleError('영상 제목을 입력해주세요.');
      return;
    }
    setTitleError('');

    // 현재 영상 개수로 order 결정
    const videos = await fetchUserVideos(user.uid);
    const order = videos.length + 1;

    const result = await uploadVideo(
      user.uid,
      title.trim(),
      selectedVideo.uri,
      selectedVideo.duration,
      selectedVideo.fileSize,
      order
    );

    if (result.success) {
      Alert.alert('업로드 완료', '영상이 업로드되었습니다.', [
        { text: '확인', onPress: () => router.back() },
      ]);
    } else {
      Alert.alert('업로드 실패', result.error);
    }
  };

  // 영상 선택/제목 입력 완료 여부
  const canUpload = selectedVideo !== null && title.trim().length > 0 && !uploading;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* 헤더 */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>영상 업로드</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* 영상 선택 영역 */}
        {!selectedVideo ? (
          // 영상 미선택 → 선택 버튼 표시
          <View style={styles.selectSection}>
            <Text style={styles.selectTitle}>영상을 선택해주세요</Text>
            <Text style={styles.selectDesc}>최대 3분, 100MB까지 가능합니다</Text>

            <View style={styles.selectButtons}>
              <TouchableOpacity
                style={styles.selectButton}
                onPress={handlePickGallery}
              >
                <Ionicons name="images-outline" size={32} color={Colors.primary} />
                <Text style={styles.selectButtonText}>갤러리</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.selectButton}
                onPress={handleRecord}
              >
                <Ionicons name="videocam-outline" size={32} color={Colors.primary} />
                <Text style={styles.selectButtonText}>촬영</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          // 영상 선택됨 → 미리보기 표시
          <View style={styles.previewSection}>
            <Video
              source={{ uri: selectedVideo.uri }}
              style={styles.preview}
              resizeMode={ResizeMode.Contain}
              useNativeControls
            />
            {/* 다시 선택 버튼 */}
            <TouchableOpacity
              style={styles.reselectButton}
              onPress={() => setSelectedVideo(null)}
            >
              <Text style={styles.reselectText}>다른 영상 선택</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 제목 입력 */}
        <Input
          label="영상 제목"
          placeholder="자기소개 PR 영상"
          value={title}
          onChangeText={setTitle}
          error={titleError}
          maxLength={50}
        />

        {/* 업로드 진행률 */}
        {uploading && (
          <View style={styles.progressSection}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
            <Text style={styles.progressText}>업로드 중... {progress}%</Text>
          </View>
        )}

        {/* 업로드 버튼 */}
        <Button
          title={uploading ? '업로드 중...' : '업로드'}
          onPress={handleUpload}
          disabled={!canUpload}
          loading={uploading}
          fullWidth
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: Spacing.xxxxl,
  },

  // 헤더
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.textPrimary,
  },

  // 영상 선택 영역
  selectSection: {
    alignItems: 'center',
    paddingVertical: Spacing.xxxxl,
    marginBottom: Spacing.xxl,
  },
  selectTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  selectDesc: {
    fontSize: 14,
    color: Colors.textTertiary,
    marginBottom: Spacing.xxxl,
  },
  selectButtons: {
    flexDirection: 'row',
    gap: Spacing.xxl,
  },
  selectButton: {
    width: 120,
    height: 100,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  selectButtonText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },

  // 영상 미리보기
  previewSection: {
    marginBottom: Spacing.xxl,
    alignItems: 'center',
  },
  preview: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: Radius.md,
    backgroundColor: '#000',
  },
  reselectButton: {
    marginTop: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  reselectText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '500',
  },

  // 진행률
  progressSection: {
    marginBottom: Spacing.xxl,
  },
  progressBar: {
    height: 6,
    backgroundColor: Colors.surfaceDark,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: Spacing.sm,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 3,
  },
  progressText: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
