import { Stack } from 'expo-router';

// 로그인 후 화면 그룹 레이아웃
export default function AppLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
