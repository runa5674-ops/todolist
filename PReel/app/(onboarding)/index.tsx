import { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  useWindowDimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Button from '@/components/Button';
import useOnboarding from '@/hooks/useOnboarding';
import { Colors } from '@/constants/colors';
import { Spacing, SCREEN_PADDING } from '@/constants/spacing';

// 온보딩 슬라이드 데이터 (3장)
// 왜 배열로 두는지: 슬라이드가 변경될 때 UI 코드 수정 없이 데이터만 교체 가능.
type Slide = {
  key: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
};

const SLIDES: Slide[] = [
  {
    key: 'pr',
    icon: 'videocam',
    title: '영상으로 나를 PR하세요',
    description: '지루한 이력서는 그만.\n영상 한 편으로 나를 보여주세요.',
  },
  {
    key: 'share',
    icon: 'link',
    title: '링크 하나로 공유',
    description: '인사팀, 지인 누구에게나\n링크 하나만 보내면 끝.',
  },
  {
    key: 'view',
    icon: 'phone-portrait-outline',
    title: '앱 설치 없이 열람',
    description: '받는 사람은 브라우저에서\n바로 영상을 볼 수 있어요.',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { finishOnboarding } = useOnboarding();
  const flatListRef = useRef<FlatList<Slide>>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  // useWindowDimensions: 창 크기 변경(F12 모바일 모드 토글 등) 시 자동 리렌더
  // 왜 Dimensions.get 대신 쓰는지: Dimensions는 모듈 로드 시점 1회만 호출되어
  // 웹에서 뷰포트 변경 시 슬라이드 너비가 구값에 고정되는 버그가 있음
  const { width: screenWidth } = useWindowDimensions();

  const isLastSlide = currentIndex === SLIDES.length - 1;
  const isFirstSlide = currentIndex === 0;

  // 스크롤 이벤트로 현재 슬라이드 인덱스 추적
  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / screenWidth);
    if (index !== currentIndex) {
      setCurrentIndex(index);
    }
  };

  // 다음 슬라이드로 이동 or 온보딩 완료
  const handleNext = async () => {
    if (isLastSlide) {
      await finishOnboarding();
      router.replace('/(auth)/login');
    } else {
      flatListRef.current?.scrollToIndex({
        index: currentIndex + 1,
        animated: true,
      });
    }
  };

  // 이전 슬라이드로 이동 (첫 슬라이드에서는 버튼 자체가 숨겨져 있음)
  const handlePrevious = () => {
    flatListRef.current?.scrollToIndex({
      index: currentIndex - 1,
      animated: true,
    });
  };

  // 도트 클릭 시 해당 슬라이드로 점프
  // 왜 필요한지: 스와이프로 한 장씩 넘기는 것보다 빠르게 원하는 슬라이드 확인 가능
  const handleDotPress = (index: number) => {
    flatListRef.current?.scrollToIndex({
      index,
      animated: true,
    });
  };

  // 상단 "로그인" 버튼: 기존 유저용 빠른 진입로
  // 왜 "건너뛰기"가 아닌 "로그인"인지: 단어를 명확히 해서
  // 이미 계정이 있는 유저가 즉시 로그인 화면으로 이동할 수 있도록 안내
  const handleLogin = async () => {
    await finishOnboarding();
    router.replace('/(auth)/login');
  };

  // 개별 슬라이드 렌더링
  // 슬라이드 너비를 동적으로 주입해 창 크기 변경에 즉시 반응
  const renderSlide = ({ item }: { item: Slide }) => (
    <View style={[styles.slide, { width: screenWidth }]}>
      <View style={styles.iconContainer}>
        <Ionicons name={item.icon} size={80} color={Colors.primary} />
      </View>
      <Text style={styles.slideTitle}>{item.title}</Text>
      <Text style={styles.slideDescription}>{item.description}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* 상단: 로그인 버튼 (모든 슬라이드에서 표시) */}
      {/* 기존 유저가 온보딩을 끝까지 안 보고 바로 로그인할 수 있도록 항상 노출 */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={handleLogin} style={styles.skipButton}>
          <Text style={styles.skipText}>로그인</Text>
        </TouchableOpacity>
      </View>

      {/* 슬라이드 영역 */}
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        renderItem={renderSlide}
        keyExtractor={(item) => item.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        // getItemLayout으로 scrollToIndex가 정확히 동작하도록 보장
        getItemLayout={(_, index) => ({
          length: screenWidth,
          offset: screenWidth * index,
          index,
        })}
        // 창 크기 변경 시 FlatList 내부 캐시 무효화 위해 key 변경
        extraData={screenWidth}
      />

      {/* 하단: 도트 인디케이터 + 이전/다음 버튼 */}
      <View style={styles.bottomArea}>
        {/* 도트는 클릭으로 해당 슬라이드로 점프. hitSlop으로 터치 영역 확장 */}
        <View style={styles.dotsContainer}>
          {SLIDES.map((_, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => handleDotPress(index)}
              hitSlop={{ top: 12, bottom: 12, left: 6, right: 6 }}
              accessibilityRole="button"
              accessibilityLabel={`${index + 1}번째 슬라이드로 이동`}
            >
              <View
                style={[
                  styles.dot,
                  index === currentIndex && styles.dotActive,
                ]}
              />
            </TouchableOpacity>
          ))}
        </View>

        {/* 버튼 영역: 첫 슬라이드는 "다음" 풀폭, 그 외에는 "이전"+"다음" 가로 배치 */}
        <View style={styles.buttonRow}>
          {!isFirstSlide && (
            <View style={styles.buttonHalf}>
              <Button
                title="이전"
                onPress={handlePrevious}
                variant="outline"
                fullWidth
              />
            </View>
          )}
          <View style={isFirstSlide ? styles.buttonFull : styles.buttonHalf}>
            <Button
              title={isLastSlide ? '시작하기' : '다음'}
              onPress={handleNext}
              fullWidth
            />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  // 상단 바 (건너뛰기)
  topBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: Spacing.md,
    height: 48,
  },
  skipButton: {
    padding: Spacing.xs,
  },
  skipText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
  },

  // 슬라이드 (width는 renderSlide에서 screenWidth로 동적 주입)
  slide: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SCREEN_PADDING,
  },
  // 아이콘 원형 배경
  iconContainer: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xxxl,
  },
  slideTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  slideDescription: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },

  // 하단 영역 (도트 + 버튼)
  bottomArea: {
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: Spacing.xxxl,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xxl,
    gap: Spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.border,
  },
  // 활성 도트는 가로로 길게 + 주색상
  dotActive: {
    width: 24,
    backgroundColor: Colors.primary,
  },

  // 버튼 영역 가로 배치 (이전 + 다음)
  buttonRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  // 두 버튼 나란히 배치할 때 각각 절반 너비
  buttonHalf: {
    flex: 1,
  },
  // 첫 슬라이드에서 "다음" 버튼만 풀폭
  buttonFull: {
    flex: 1,
  },
});
