import React, { useEffect, useState, useRef } from 'react';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDopaStore } from '../store/useDopaStore';
import { StyleSheet, Platform, Text, AppState, Animated, Image } from 'react-native';
import { themes } from '../styles/theme';
import * as SplashScreen from 'expo-splash-screen';

// 앱 로딩 중 스플래시가 자동으로 숨겨지는 것을 방지
SplashScreen.preventAutoHideAsync().catch(() => {});

function AppTabs() {
  const resetDailyIfNewDay = useDopaStore((state) => state.resetDailyIfNewDay);
  const theme = useDopaStore((state) => state.theme);
  const currentTheme = themes[theme] || themes.dark;
  const insets = useSafeAreaInsets();

  useEffect(() => {
    // 1. 앱 진입 시 혹은 마운트 시 날짜 체크하여 오늘 루틴 리셋
    resetDailyIfNewDay();

    // 2. AppState 리스너: 백그라운드에서 포어그라운드로 올 때 자정 리셋 체크
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        resetDailyIfNewDay();
      }
    });

    // 3. 자정 전직 타이머: 앱이 활성화된 상태에서 자정이 넘어가면 즉시 리셋
    const interval = setInterval(() => {
      resetDailyIfNewDay();
    }, 60000); // 1분마다 체크

    return () => {
      subscription.remove();
      clearInterval(interval);
    };
  }, [resetDailyIfNewDay]);

  return (
    <Tabs
      screenOptions={{
        tabBarStyle: {
          backgroundColor: currentTheme.tabBg,
          borderTopColor: currentTheme.tabBorder,
          // 기기 하단 소프트 바(소프트 키) 높이만큼 유동적으로 늘리고 여백 추가
          height: Platform.OS === 'ios' ? 48 + insets.bottom : 56 + insets.bottom,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: currentTheme.accent,
        tabBarInactiveTintColor: currentTheme.textSecondary,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        headerStyle: {
          backgroundColor: currentTheme.background,
          borderBottomColor: currentTheme.border,
          borderBottomWidth: 1,
          ...Platform.select({
            web: {
              height: 64,
            },
          }),
        },
        headerTitleStyle: {
          color: currentTheme.textPrimary,
          fontSize: 18,
          fontWeight: '800',
        },
        headerTitleAlign: 'center',
        headerShadowVisible: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: '도파민 대시보드',
          tabBarLabel: '대시보드',
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>
              🏠
            </Text>
          ),
        }}
      />
      <Tabs.Screen
        name="manage"
        options={{
          title: '나의 디톡스 루틴',
          tabBarLabel: '루틴 관리',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>
              📝
            </Text>
          ),
        }}
      />
      <Tabs.Screen
        name="report"
        options={{
          title: '데일리 디톡스 리포트',
          tabBarLabel: '통계/알림',
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>
              📊
            </Text>
          ),
        }}
      />
    </Tabs>
  );
}

export default function RootLayout() {
  const theme = useDopaStore((state) => state.theme);
  const isHydrated = useDopaStore((state) => state.isHydrated);
  const currentTheme = themes[theme] || themes.dark;

  const [showCustomSplash, setShowCustomSplash] = useState(true);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isHydrated) {
      // Native splash screen hide immediately
      SplashScreen.hideAsync().catch(() => {});

      // Custom React Native splash screen fade out over 600ms
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }).start(() => {
        setShowCustomSplash(false);
      });
    }
  }, [isHydrated]);

  return (
    <SafeAreaProvider style={[styles.container, { backgroundColor: currentTheme.background }]}>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      <AppTabs />
      
      {showCustomSplash && (
        <Animated.View 
          style={[
            StyleSheet.absoluteFill, 
            { 
              opacity: fadeAnim, 
              backgroundColor: '#090d16', 
              zIndex: 9999,
              alignItems: 'center',
              justifyContent: 'center'
            }
          ]}
        >
          <Image 
            source={require('../../assets/splash-image.png')} 
            style={{ width: '100%', height: '100%' }} 
            resizeMode="cover"
          />
        </Animated.View>
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
