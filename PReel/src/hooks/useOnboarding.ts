import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 온보딩 완료 여부를 기기 로컬에 저장하는 키
// 왜 AsyncStorage를 쓰는지: 첫 실행 시 1회만 표시해야 하므로 기기에 플래그 필요.
// Firestore를 쓰지 않는 이유는 로그인 전(비회원) 시점에도 판별이 필요하기 때문.
const ONBOARDING_COMPLETED_KEY = '@preel/onboarding_completed';

// 모듈 스코프 상태 (모든 useOnboarding 인스턴스가 공유)
// 왜 모듈 스코프 쓰는지: useOnboarding을 여러 컴포넌트에서 호출해도
// 각자 useState 인스턴스를 갖기 때문에, 한쪽에서 finishOnboarding을 호출해도
// 다른 쪽 인스턴스는 변경을 모름.
// → 모듈 변수 + 리스너 패턴으로 모든 인스턴스 즉시 동기화.
let completedState: boolean | null = null;
let loadingState = true;
const listeners = new Set<() => void>();

// 앱 시작 시 1회만 AsyncStorage에서 초기 로드
// 즉시 실행 IIFE — 모듈이 import되는 순간 한 번만 동작
(async () => {
  try {
    const value = await AsyncStorage.getItem(ONBOARDING_COMPLETED_KEY);
    completedState = value === 'true';
  } catch {
    // AsyncStorage 실패 시 온보딩 보여주는 쪽으로 fallback
    completedState = false;
  } finally {
    loadingState = false;
    listeners.forEach((l) => l());
  }
})();

// 온보딩 완료 처리 — 모든 인스턴스에 즉시 전파됨
const finishOnboarding = async (): Promise<void> => {
  completedState = true;
  try {
    await AsyncStorage.setItem(ONBOARDING_COMPLETED_KEY, 'true');
  } catch {
    // AsyncStorage 실패해도 메모리 상태는 유지 (현재 세션은 진행 가능)
  }
  listeners.forEach((l) => l());
};

type OnboardingState = {
  // null = 아직 확인 중, true = 완료됨, false = 미완료
  completed: boolean | null;
  loading: boolean;
  finishOnboarding: () => Promise<void>;
};

export default function useOnboarding(): OnboardingState {
  // 강제 리렌더링용 더미 state — 리스너가 호출되면 카운터 증가시켜 컴포넌트 리렌더
  const [, setTick] = useState(0);

  useEffect(() => {
    const listener = () => setTick((t) => t + 1);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  return {
    completed: completedState,
    loading: loadingState,
    finishOnboarding,
  };
}
