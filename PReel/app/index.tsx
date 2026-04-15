import { Redirect } from 'expo-router';

// 앱 진입점 — _layout.tsx에서 인증 상태에 따라 리다이렉트 처리
export default function Index() {
  return <Redirect href="/(auth)/login" />;
}
