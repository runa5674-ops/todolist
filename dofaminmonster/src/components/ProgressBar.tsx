import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Text, Animated, Dimensions } from 'react-native';

interface ProgressBarProps {
  purification: number; // 0 ~ 100
}

export default function ProgressBar({ purification }: ProgressBarProps) {
  // 0 ~ 1 범위로 애니메이션 처리
  const animatedValue = useRef(new Animated.Value(purification / 100)).current;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: purification / 100,
      duration: 600,
      useNativeDriver: false, // 레이아웃(flex/width) 애니메이션이므로 false
    }).start();
  }, [purification]);

  // 애니메이션을 퍼센티지 문자열로 보간
  const fillWidth = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const pollution = 100 - purification;

  // 정화도 수치에 따른 테마 색상 획득
  const getThemeColors = () => {
    if (purification >= 80) {
      return {
        purifyColor: 'hsl(150, 85%, 45%)', // 찬란한 초록
        pollutedColor: 'rgba(255, 255, 255, 0.1)',
        textColor: '#a7f3d0',
      };
    } else if (purification >= 40) {
      return {
        purifyColor: 'hsl(200, 90%, 50%)', // 차분한 파랑
        pollutedColor: 'rgba(255, 255, 255, 0.1)',
        textColor: '#bae6fd',
      };
    } else {
      return {
        purifyColor: 'hsl(340, 85%, 50%)', // 위험한 크림슨 레드
        pollutedColor: 'rgba(255, 255, 255, 0.15)',
        textColor: '#fecdd3',
      };
    }
  };

  const colors = getThemeColors();

  return (
    <View style={styles.container}>
      <View style={styles.labelContainer}>
        <Text style={[styles.labelText, { color: colors.purifyColor }]}>
          🌱 정화도 {purification}%
        </Text>
        <Text style={[styles.labelText, { color: '#94a3b8' }]}>
          오염도 {pollution}% 👾
        </Text>
      </View>
      
      {/* 바깥 컨테이너 (Track) */}
      <View style={styles.track}>
        {/* 오염 영역 (기본 배경으로 오염도 색상을 깔아둠) */}
        <View style={[styles.pollutionFill, { backgroundColor: colors.pollutedColor }]} />
        
        {/* 정화 영역 (움직이는 바) */}
        <Animated.View 
          style={[
            styles.purificationFill, 
            { 
              width: fillWidth, 
              backgroundColor: colors.purifyColor 
            }
          ]} 
        />
      </View>
      
      {/* 미세 인디케이터 라인 가이드 */}
      <View style={styles.indicatorContainer}>
        <Text style={styles.indicatorText}>0</Text>
        <View style={styles.midLine} />
        <Text style={styles.indicatorText}>100</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingVertical: 12,
  },
  labelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  labelText: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  track: {
    height: 18,
    borderRadius: 9,
    backgroundColor: '#1e293b', // 슬레이트 다크
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1.5,
    borderColor: '#334155',
  },
  pollutionFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
  purificationFill: {
    height: '100%',
    borderRadius: 9,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    // 빛나는 효과 (Web 전용 포함)
    elevation: 3,
  },
  indicatorContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    paddingHorizontal: 2,
  },
  indicatorText: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '500',
  },
  midLine: {
    width: 1.5,
    height: 6,
    backgroundColor: '#475569',
  },
});
