import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Text, Animated } from 'react-native';
import { useDopaStore } from '../store/useDopaStore';
import { themes } from '../styles/theme';

interface ProgressBarProps {
  purification?: number; // 하위 호환성
  value?: number;
  maxValue?: number;
  type?: 'purification' | 'xp';
  label?: string;
}

export default function ProgressBar({
  purification,
  value,
  maxValue = 100,
  type = 'purification',
  label,
}: ProgressBarProps) {
  const theme = useDopaStore((state) => state.theme);
  const currentTheme = themes[theme] || themes.dark;

  // 값 바인딩
  const actualValue = purification !== undefined ? purification : (value ?? 0);
  const actualMax = purification !== undefined ? 100 : maxValue;
  const actualType = purification !== undefined ? 'purification' : type;

  // 비율 계산 (0 ~ 1)
  const ratio = actualMax > 0 ? Math.max(0, Math.min(1, actualValue / actualMax)) : 0;
  const animatedValue = useRef(new Animated.Value(ratio)).current;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: ratio,
      duration: 600,
      useNativeDriver: false,
    }).start();
  }, [ratio]);

  const fillWidth = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  // 수치 종류에 따른 채우기 및 배경 색상 획득
  const getColors = () => {
    if (actualType === 'xp') {
      return {
        fillColor: '#eab308', // 골드 엘로우
        bgColor: 'rgba(234, 179, 8, 0.1)',
        textColor: theme === 'dark' ? '#fef08a' : '#854d0e',
      };
    }

    // purification 타입
    if (actualValue >= 80) {
      return {
        fillColor: 'hsl(150, 85%, 45%)', // 찬란한 초록
        bgColor: 'rgba(16, 185, 129, 0.1)',
        textColor: theme === 'dark' ? '#a7f3d0' : '#065f46',
      };
    } else if (actualValue >= 40) {
      return {
        fillColor: 'hsl(200, 90%, 50%)', // 차분한 파랑
        bgColor: 'rgba(59, 130, 246, 0.1)',
        textColor: theme === 'dark' ? '#bae6fd' : '#1e40af',
      };
    } else {
      return {
        fillColor: 'hsl(340, 85%, 50%)', // 위험한 크림슨 레드
        bgColor: 'rgba(239, 68, 68, 0.15)',
        textColor: theme === 'dark' ? '#fecdd3' : '#991b1b',
      };
    }
  };

  const colors = getColors();
  const percentage = Math.round(ratio * 100);

  // 라벨 설정
  const displayLabel = label ?? (
    actualType === 'xp'
      ? `⭐ EXP ${actualValue}/${actualMax} (${percentage}%)`
      : `🌱 정화도 ${actualValue}%`
  );

  const subLabel = actualType === 'purification' ? `오염도 ${100 - actualValue}% 👾` : null;

  return (
    <View style={styles.container}>
      <View style={styles.labelContainer}>
        <Text style={[styles.labelText, { color: colors.textColor }]}>
          {displayLabel}
        </Text>
        {subLabel && (
          <Text style={[styles.labelText, { color: currentTheme.textSecondary }]}>
            {subLabel}
          </Text>
        )}
      </View>
      
      {/* 바깥 컨테이너 (Track) */}
      <View style={[styles.track, { backgroundColor: currentTheme.background, borderColor: currentTheme.border }]}>
        {/* 뒷배경 채우기 */}
        <View style={[styles.pollutionFill, { backgroundColor: colors.bgColor }]} />
        
        {/* 게이지 바 */}
        <Animated.View 
          style={[
            styles.purificationFill, 
            { 
              width: fillWidth, 
              backgroundColor: colors.fillColor 
            }
          ]} 
        />
      </View>
      
      {/* 가이드 라인 */}
      <View style={styles.indicatorContainer}>
        <Text style={[styles.indicatorText, { color: currentTheme.textMuted }]}>0</Text>
        {actualType === 'purification' && <View style={[styles.midLine, { backgroundColor: currentTheme.border }]} />}
        <Text style={[styles.indicatorText, { color: currentTheme.textMuted }]}>{actualMax}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingVertical: 8,
  },
  labelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  labelText: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  track: {
    height: 16,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1.5,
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
    borderRadius: 8,
    elevation: 2,
  },
  indicatorContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    paddingHorizontal: 2,
  },
  indicatorText: {
    fontSize: 10,
    fontWeight: '500',
  },
  midLine: {
    width: 1.5,
    height: 6,
  },
});
