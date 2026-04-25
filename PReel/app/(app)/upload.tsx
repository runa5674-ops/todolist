import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Button from '@/components/Button';
import Input from '@/components/Input';
import VideoPlayer from '@/components/VideoPlayer';
import useAuth from '@/hooks/useAuth';
import useVideoUpload, { VideoPickResult } from '@/hooks/useVideoUpload';
import { Colors } from '@/constants/colors';
import { Spacing, Radius, SCREEN_PADDING } from '@/constants/spacing';
import { Typography } from '@/constants/typography';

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
  // iPhone 호환성 안내 카드 펼침 상태 (기본 접힘)
  const [showIphoneGuide, setShowIphoneGuide] = useState(false);
  // 업로드 완료 여부 (성공 화면 표시용)
  const [uploadSuccess, setUploadSuccess] = useState(false);

  // .mov 확장자 감지 (iPhone HEVC 가능성 높음)
  // 왜 이렇게 체크하는지: 브라우저에서 HEVC 코덱은 재생 안 되는 경우 많음
  const isMovFile = (uri: string): boolean => {
    return uri.toLowerCase().includes('.mov');
  };

  // .mov 파일 경고 다이얼로그 (웹/앱 모두 동작)
  // 왜 window.confirm 통일: 웹에서는 Alert.alert 콜백이 동작 안 해서
  // 앱 환경에서도 confirm()은 정상 동작 (React Native에서는 Alert로 개선 가능)
  const confirmMovUpload = (): boolean => {
    const message =
      '아이폰으로 촬영한 .mov 영상은 Chrome/Edge 브라우저에서 재생이 안 될 수 있습니다.\n\n' +
      '● 권장 해결 방법\n' +
      '1. 아이폰 설정 → 카메라 → 포맷 → "높은 호환성" 선택 후 재촬영\n' +
      '2. CloudConvert.com에서 .mp4로 변환\n\n' +
      '그래도 이 영상으로 계속 진행할까요?';

    if (Platform.OS === 'web') {
      return window.confirm(message);
    }
    // 앱에서는 Alert.alert로 확인 다이얼로그 (동기 반환 불가이므로 기본 허용)
    // TODO: 앱 환경에서 비동기 모달 확인으로 개선 필요
    Alert.alert('아이폰 영상 감지', message);
    return true;
  };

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

    // .mov 파일이면 경고 후 계속 여부 확인
    if (isMovFile(result.uri) && !confirmMovUpload()) {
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

    // 카메라 촬영도 .mov일 가능성 있음 (iPhone 네이티브)
    if (isMovFile(result.uri) && !confirmMovUpload()) {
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
      // 성공 화면 표시 후 1.5초 뒤 홈으로 자동 이동
      // 웹 Alert.alert 버튼 콜백 미동작 이슈 우회 + 더 명확한 UX
      setUploadSuccess(true);
      setTimeout(() => {
        router.back();
      }, 1500);
    } else {
      Alert.alert('업로드 실패', result.error || '알 수 없는 오류가 발생했습니다.');
    }
  };

  // 영상 선택/제목 입력 완료 여부
  const canUpload = selectedVideo !== null && title.trim().length > 0 && !uploading;

  // 업로드 성공 시 전체 화면 오버레이 표시
  if (uploadSuccess) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.successContainer}>
          <View style={styles.successIconCircle}>
            <Ionicons name="checkmark" size={56} color={Colors.textWhite} />
          </View>
          <Text style={styles.successTitle}>업로드 완료!</Text>
          <Text style={styles.successDesc}>영상이 정상적으로 등록되었습니다</Text>
          <Text style={styles.successRedirect}>잠시 후 홈으로 이동합니다...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* 헤더 (link/settings 화면과 동일 패턴) */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>영상 업로드</Text>
          <View style={styles.headerSpacer} />
        </View>

        {/* 아이폰 사용자 호환성 안내 카드 */}
        {/* 왜 필요한지: iPhone 기본 포맷 .mov(HEVC)는 Chrome/Edge에서 재생 불가 */}
        <TouchableOpacity
          style={styles.iphoneGuide}
          onPress={() => setShowIphoneGuide(!showIphoneGuide)}
          activeOpacity={0.7}
        >
          <View style={styles.iphoneGuideHeader}>
            <Ionicons name="phone-portrait-outline" size={18} color={Colors.primary} />
            <Text style={styles.iphoneGuideTitle}>
              아이폰 사용자라면 꼭 확인해주세요
            </Text>
            <Ionicons
              name={showIphoneGuide ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={Colors.textSecondary}
            />
          </View>

          {showIphoneGuide && (
            <View style={styles.iphoneGuideBody}>
              <Text style={styles.iphoneGuideText}>
                아이폰은 기본적으로 .mov 포맷으로 영상을 저장하는데,{'\n'}
                일부 브라우저에서 재생이 안 될 수 있어요.
              </Text>
              <View style={styles.iphoneGuideStep}>
                <Text style={styles.iphoneGuideStepLabel}>권장 설정</Text>
                <Text style={styles.iphoneGuideStepDesc}>
                  설정 → 카메라 → 포맷 → <Text style={styles.iphoneGuideBold}>높은 호환성</Text> 선택
                </Text>
              </View>
              <Text style={styles.iphoneGuideTip}>
                이미 .mov 영상이 있다면 CloudConvert.com에서 .mp4로 변환 후 업로드하세요.
              </Text>
            </View>
          )}
        </TouchableOpacity>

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
            <View style={styles.preview}>
              <VideoPlayer uri={selectedVideo.uri} />
            </View>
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

  // 업로드 성공 화면 (전체 화면 오버레이)
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SCREEN_PADDING,
  },
  successIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xxl,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  successDesc: {
    fontSize: 15,
    color: Colors.textSecondary,
    marginBottom: Spacing.xxxl,
  },
  successRedirect: {
    fontSize: 13,
    color: Colors.textTertiary,
  },

  // 헤더 (link/settings와 동일 패턴: 좌측 ← + 가운데 타이틀 + 우측 균형용 빈 공간)
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  backButton: {
    padding: Spacing.xs,
  },
  // 헤더 좌우 균형용 빈 공간 (뒤로가기 24 + 패딩 8 = 32)
  headerSpacer: {
    width: 32,
  },

  // 아이폰 호환성 안내 카드
  iphoneGuide: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  iphoneGuideHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  iphoneGuideTitle: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  iphoneGuideBody: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: Spacing.md,
  },
  iphoneGuideText: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  iphoneGuideStep: {
    backgroundColor: Colors.background,
    padding: Spacing.md,
    borderRadius: Radius.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  iphoneGuideStepLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: Spacing.xs,
  },
  iphoneGuideStepDesc: {
    fontSize: 13,
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  iphoneGuideBold: {
    fontWeight: '700',
    color: Colors.primary,
  },
  iphoneGuideTip: {
    fontSize: 12,
    color: Colors.textTertiary,
    fontStyle: 'italic',
  },
  headerTitle: {
    flex: 1,
    ...Typography.heading,
    color: Colors.textPrimary,
    textAlign: 'center',
  },

  // 영상 선택 영역
  selectSection: {
    alignItems: 'center',
    paddingVertical: Spacing.xxxxl,
    marginBottom: Spacing.xxl,
  },
  selectTitle: {
    ...Typography.heading,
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
  // 미리보기: 고정 높이 + Contain 모드로 가로/세로 영상 모두 수용
  preview: {
    width: '100%',
    height: 320,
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
