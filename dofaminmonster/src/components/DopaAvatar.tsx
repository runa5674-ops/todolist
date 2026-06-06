import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Text, Animated, Platform } from 'react-native';

interface DopaAvatarProps {
  purification: number;
}

export default function DopaAvatar({ purification }: DopaAvatarProps) {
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
    <View style={styles.container}>
      {/* 아바타 글로우 배경 서클 */}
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
                boxShadow: `0 10px 25px ${state.shadowColor}66` // 40% 투명도
              } as any
            })
          ]}
        >
          {/* 캐릭터 이모지 */}
          <Text style={styles.emojiText}>{state.emoji}</Text>
        </Animated.View>
      </View>

      {/* 상태 텍스트 영역 */}
      <View style={styles.textCard}>
        <Text style={[styles.titleText, { color: state.gradient[0] }]}>
          {state.name}
        </Text>
        <Text style={styles.descText}>
          {state.desc}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
    width: '100%',
  },
  glowContainer: {
    // iOS 그림자
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    // Android 그림자
    elevation: 10,
    marginBottom: 20,
  },
  avatarCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  emojiText: {
    fontSize: 64,
    ...Platform.select({
      ios: {
        lineHeight: 80,
      },
      android: {
        lineHeight: 80,
      },
    }),
  },
  textCard: {
    backgroundColor: '#1e293b', // 카드 다크 슬레이트
    borderRadius: 16,
    padding: 16,
    width: '90%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  titleText: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
  descText: {
    fontSize: 13,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 18,
  },
});
