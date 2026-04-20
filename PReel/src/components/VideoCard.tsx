import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Spacing, Radius, Shadows, CARD_PADDING } from '@/constants/spacing';

type VideoCardProps = {
  title: string;
  duration: number; // 초 단위
  onPress: () => void;
  onDelete: () => void;
};

// 초 → "M:SS" 형식 변환
const formatDuration = (seconds: number): string => {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return `${min}:${sec.toString().padStart(2, '0')}`;
};

export default function VideoCard({
  title,
  duration,
  onPress,
  onDelete,
}: VideoCardProps) {
  // 삭제 확인 다이얼로그 (웹/앱 분기)
  const handleDelete = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('이 영상을 삭제하시겠습니까?')) {
        onDelete();
      }
      return;
    }

    Alert.alert(
      '영상 삭제',
      '이 영상을 삭제하시겠습니까?',
      [
        { text: '취소', style: 'cancel' },
        { text: '삭제', style: 'destructive', onPress: onDelete },
      ]
    );
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      {/* 영상 썸네일 영역 (기본 배경) */}
      <View style={styles.thumbnail}>
        {/* 원형 재생 버튼 - Unicode 삼각형 사용 (폰트 로드 이슈 회피) */}
        <View style={styles.playButton}>
          <Text style={styles.playTriangle}>▶</Text>
        </View>
        {/* 재생시간 표시 */}
        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>{formatDuration(duration)}</Text>
        </View>
      </View>

      {/* 하단 정보 영역 */}
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>

        {/* 삭제 버튼 */}
        <TouchableOpacity onPress={handleDelete} style={styles.deleteButton}>
          <Ionicons name="trash-outline" size={18} color={Colors.error} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.background,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
    ...Shadows.sm,
  },
  thumbnail: {
    height: 180,
    backgroundColor: '#1A1A2E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // 원형 재생 버튼: 반투명 흰 배경 + 테두리
  playButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Unicode 재생 삼각형 (▶)
  // 왜 Unicode 쓰는지: Ionicons 폰트가 웹에서 일부 글리프 로드 안 될 수 있음 → Unicode는 모든 폰트 내장
  playTriangle: {
    color: Colors.textWhite,
    fontSize: 22,
    marginLeft: 4,
    lineHeight: 22,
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
  info: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: CARD_PADDING,
  },
  title: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginRight: Spacing.sm,
  },
  deleteButton: {
    padding: Spacing.xs,
  },
});
