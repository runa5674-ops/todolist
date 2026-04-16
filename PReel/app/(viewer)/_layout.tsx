import { Stack } from 'expo-router';

// 열람 페이지 전용 Stack 레이아웃 (헤더 숨김)
export default function ViewerLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
