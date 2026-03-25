import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

// 가벼운 터치 피드백 (버튼 탭, 재료 선택)
export function lightHaptic() {
  if (Platform.OS !== 'web') {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }
}

// 중간 피드백 (재료 추가 완료)
export function mediumHaptic() {
  if (Platform.OS !== 'web') {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }
}

// 성공 피드백 (추천 완료, 저장 완료)
export function successHaptic() {
  if (Platform.OS !== 'web') {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }
}

// 경고 피드백 (삭제 확인)
export function warningHaptic() {
  if (Platform.OS !== 'web') {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  }
}
