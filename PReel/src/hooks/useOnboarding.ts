import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 온보딩 완료 여부를 기기 로컬에 저장하는 키
// 왜 AsyncStorage를 쓰는지: 첫 실행 시 1회만 표시해야 하므로 기기에 플래그가 필요.
// Firestore를 쓰지 않는 이유는 로그인 전(비회원) 시점에도 판별이 필요하기 때문이다.
const ONBOARDING_COMPLETED_KEY = '@preel/onboarding_completed';

type OnboardingState = {
  // null = 아직 확인 중, true = 완료됨, false = 미완료
  completed: boolean | null;
  // AsyncStorage 조회 중
  loading: boolean;
  // 온보딩 완료 처리 (마지막 슬라이드 "시작하기" 버튼)
  finishOnboarding: () => Promise<void>;
};

export default function useOnboarding(): OnboardingState {
  const [completed, setCompleted] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  // 앱 시작 시 저장된 플래그 조회
  useEffect(() => {
    const checkCompleted = async () => {
      try {
        const value = await AsyncStorage.getItem(ONBOARDING_COMPLETED_KEY);
        setCompleted(value === 'true');
      } catch {
        // AsyncStorage 실패 시 온보딩 보여주는 쪽으로 fallback
        setCompleted(false);
      } finally {
        setLoading(false);
      }
    };

    checkCompleted();
  }, []);

  // 온보딩 완료 플래그 저장
  const finishOnboarding = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_COMPLETED_KEY, 'true');
      setCompleted(true);
    } catch {
      // 저장 실패해도 현재 세션은 진행시키되, 다음 실행 시 다시 보일 수 있음
      setCompleted(true);
    }
  };

  return { completed, loading, finishOnboarding };
}
