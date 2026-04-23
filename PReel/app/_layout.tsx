import { useEffect, useState } from 'react';
import { Slot, useRouter, useSegments } from 'expo-router';
import { useFonts } from 'expo-font';
import { Ionicons } from '@expo/vector-icons';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/config/firebase';
import useAuth from '@/hooks/useAuth';
import useOnboarding from '@/hooks/useOnboarding';

export default function RootLayout() {
  // 아이콘 폰트 로드 (웹에서 Ionicons 렌더링 이슈 해결)
  const [fontsLoaded] = useFonts({
    ...Ionicons.font,
  });

  const { user, loading } = useAuth();
  const { completed: onboardingCompleted, loading: onboardingLoading } =
    useOnboarding();
  const router = useRouter();
  const segments = useSegments();
  const [checkingProfile, setCheckingProfile] = useState(false);

  // 로그인 상태 + 온보딩 완료 여부 + 프로필 작성 여부에 따라 화면 분기
  useEffect(() => {
    if (loading || onboardingLoading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inViewerGroup = segments[0] === '(viewer)';
    const inOnboardingGroup = segments[0] === '(onboarding)';

    // (viewer) 그룹(웹 열람 페이지)은 인증/온보딩 체크에서 완전히 제외
    // 열람자는 로그인 없이 /{linkId} 경로로 접근 가능해야 함
    if (inViewerGroup) return;

    // 온보딩 미완료 + 비로그인 상태 → 온보딩으로 이동
    // 왜 비로그인 조건을 함께 체크하는지: 기존 로그인 유저가 새 기기에서 로그인했을 때
    // 온보딩을 다시 보여주는 것은 과잉 → 로그인 유저는 온보딩 스킵
    if (!user && onboardingCompleted === false && !inOnboardingGroup) {
      router.replace('/(onboarding)');
      return;
    }

    // 온보딩 중이지만 이미 완료 상태면 로그인으로 강제 이동
    // (AsyncStorage 상태가 중간에 변경된 극단적 케이스 방어)
    if (inOnboardingGroup && onboardingCompleted === true) {
      router.replace('/(auth)/login');
      return;
    }

    if (!user && !inAuthGroup && !inOnboardingGroup) {
      // 로그인 안 됨 → 로그인 화면으로
      router.replace('/(auth)/login');
    } else if (user && inAuthGroup) {
      // 로그인 됨 → 프로필 작성 여부 확인 후 분기
      checkProfileAndRedirect(user.uid);
    }
  }, [user, loading, segments, onboardingCompleted, onboardingLoading]);

  // Firestore에서 프로필 존재 여부 확인
  const checkProfileAndRedirect = async (userId: string) => {
    setCheckingProfile(true);
    try {
      const docSnap = await getDoc(doc(db, 'users', userId));
      if (docSnap.exists()) {
        // 프로필 있음 → 홈으로
        router.replace('/(app)/home');
      } else {
        // 프로필 없음 → 프로필 작성으로
        router.replace('/(app)/profile-setup');
      }
    } catch {
      // 에러 시 홈으로 이동
      router.replace('/(app)/home');
    } finally {
      setCheckingProfile(false);
    }
  };

  // 로딩 중에는 빈 화면 (폰트 + 인증 + 온보딩 체크 포함)
  if (loading || onboardingLoading || checkingProfile || !fontsLoaded)
    return null;

  return <Slot />;
}
