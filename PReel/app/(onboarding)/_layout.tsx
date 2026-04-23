import { Slot } from 'expo-router';

// 온보딩 그룹 레이아웃
// 왜 별도 그룹으로 두는지: 루트 _layout.tsx의 인증 분기에서
// 온보딩 경로를 명시적으로 식별해 리다이렉트 대상에서 제외하기 위함.
export default function OnboardingLayout() {
  return <Slot />;
}
