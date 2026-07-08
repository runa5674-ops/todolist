import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Text, Animated, Platform } from 'react-native';
import { useDopaStore } from '../store/useDopaStore';
import { themes } from '../styles/theme';

interface DopaAvatarProps {
  purification: number;
}

export default function DopaAvatar({ purification }: DopaAvatarProps) {
  const theme = useDopaStore((state) => state.theme);
  const currentTheme = themes[theme] || themes.dark;

  // 캐릭터의 '숨쉬기' 애니메이션 (스케일 효과)
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // 무한 루프 숨쉬기 애니메이션
    const breathing = Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.05,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    );
    breathing.start();

    return () => breathing.stop();
  }, []);

  // 상태 판별
  const getAvatarState = () => {
    if (purification >= 80) {
      return {
        name: '정화된 엔젤 도파 ✨',
        emoji: '👼',
        desc: '빛나는 오라와 함께 도파가 성자의 상태에 도달했습니다. 극도의 절제력과 온전한 집중 상태를 즐기고 있습니다!',
        gradient: ['#10b981', '#059669'], // 에메랄드 그린
        shadowColor: '#10b981',
      };
    } else if (purification >= 40) {
      return {
        name: '평온한 곰돌이 도파 🧸',
        emoji: '🧸',
        desc: '유혹에 흔들리지 않고 중심을 잡고 있습니다. 맑은 정신으로 루틴을 하나씩 격파해 나가고 있는 단계입니다.',
        gradient: ['#3b82f6', '#1d4ed8'], // 코발트 블루
        shadowColor: '#3b82f6',
      };
    } else {
      return {
        name: '오염된 좀비 도파 👾',
        emoji: '🧟',
        desc: '도파민 자극(숏폼, 게임)에 중독되어 영혼을 잃어가고 있습니다! 즉시 정화 루틴을 가동하여 구해내야 합니다.',
        gradient: ['#ec4899', '#be185d'], // 크림슨 핑크/레드
        shadowColor: '#ec4899',
      };
    }
  };

  const state = getAvatarState();

  return (
    <View 
      style={[
        styles.container, 
        { 
          backgroundColor: currentTheme.card, 
          borderColor: currentTheme.border,
          borderWidth: 1.5
        }
      ]}
    >
      {/* 아바타 글로우 배경 서클 (정중앙) */}
      <View style={[styles.glowContainer, { shadowColor: state.shadowColor }]}>
        <Animated.View 
          style={[
            styles.avatarCircle, 
            { 
              transform: [{ scale: scaleAnim }], 
              backgroundColor: state.gradient[0] 
            },
            Platform.select({
              web: {
                backgroundImage: `linear-gradient(135deg, ${state.gradient[0]}, ${state.gradient[1]})`,
                boxShadow: `0 8px 24px ${state.shadowColor}55` 
              } as any
            })
          ]}
        >
          {/* 캐릭터 이모지 */}
          <Text style={styles.emojiText}>{state.emoji}</Text>
        </Animated.View>
      </View>

      {/* 상태 텍스트 영역 (하단 정중앙) */}
      <View style={styles.textContainer}>
        <Text style={[styles.titleText, { color: state.gradient[0] }]}>
          {state.name}
        </Text>
        <Text style={[styles.descText, { color: currentTheme.textSecondary }]}>
          {state.desc}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
    borderRadius: 16,
    marginVertical: 12,
    width: '100%',
    gap: 16,
  },
  glowContainer: {
    // iOS 그림자
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    // Android 그림자
    elevation: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  emojiText: {
    fontSize: 64,
    ...Platform.select({
      ios: {
        lineHeight: 76,
      },
      android: {
        lineHeight: 76,
      },
    }),
  },
  textContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleText: {
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 6,
    textAlign: 'center',
  },
  descText: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    paddingHorizontal: 12,
  },
});
