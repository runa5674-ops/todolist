import React, { useEffect } from 'react';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useDopaStore } from '../store/useDopaStore';
import { StyleSheet, Platform, Text } from 'react-native';

export default function RootLayout() {
  const resetDailyIfNewDay = useDopaStore((state) => state.resetDailyIfNewDay);

  useEffect(() => {
    // 앱 진입 시 혹은 마운트 시 날짜 체크하여 오늘 루틴 리셋
    resetDailyIfNewDay();
  }, []);

  return (
    <SafeAreaProvider style={styles.container}>
      <StatusBar style="light" />
      <Tabs
        screenOptions={{
          tabBarStyle: {
            backgroundColor: '#0f172a', // 깊은 슬레이트 다크
            borderTopColor: '#1e293b', // 경계선 Slate-800
            height: Platform.OS === 'ios' ? 88 : 64,
            paddingBottom: Platform.OS === 'ios' ? 30 : 12,
            paddingTop: 8,
          },
          tabBarActiveTintColor: '#3b82f6', // 액티브: Dodger Blue
          tabBarInactiveTintColor: '#64748b', // 비활성: Slate Gray
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '600',
          },
          headerStyle: {
            backgroundColor: '#0f172a',
            borderBottomColor: '#1e293b',
            borderBottomWidth: 1,
            ...Platform.select({
              web: {
                height: 64,
              },
            }),
          },
          headerTitleStyle: {
            color: '#f8fafc',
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
      </Tabs>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
});
