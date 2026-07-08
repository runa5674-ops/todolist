import { Platform, Vibration } from 'react-native';

// 모바일 환경에서만 expo 패키지 지연 로딩 (웹 환경 등에서의 에러 방지)
let Audio: any = null;

if (Platform.OS === 'ios') {
  try {
    const expoAv = require('expo-av');
    Audio = expoAv.Audio;
  } catch (e) {
    console.warn('Failed to load expo-av:', e);
  }
}

// 무료 로열티 오디오 리소스 URL (Mixkit 제공)
const SOUNDS = {
  success: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-84.wav', // 맑은 실로폰 음
  failure: 'https://assets.mixkit.co/active_storage/sfx/951/951-84.wav',   // 가벼운 부저 경고음
  levelUp: 'https://assets.mixkit.co/active_storage/sfx/2019/2019-84.wav', // 레벨업 팡파레 효과음
};

/**
 * 지정된 효과음을 재생합니다. (크로스 플랫폼 호환)
 */
export const playSound = async (type: 'success' | 'failure' | 'levelUp') => {
  const url = SOUNDS[type];
  if (Platform.OS === 'web') {
    try {
      const audio = new globalThis.Audio(url);
      audio.volume = 0.4;
      await audio.play();
    } catch (e) {
      console.warn('Web audio play failed (interaction required first):', e);
    }
  } else if (Platform.OS === 'ios') {
    if (Audio) {
      try {
        // iOS 진동 모드에서도 소리가 나도록 오디오 모드 설정
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          allowsRecordingIOS: false,
          staysActiveInBackground: false,
        });

        const { sound } = await Audio.Sound.createAsync(
          { uri: url },
          { shouldPlay: true, volume: 0.5 }
        );

        // 재생 완료 시 메모리 누수 방지를 위한 언로드(Unload)
        sound.setOnPlaybackStatusUpdate((status: any) => {
          if (status.didJustFinish) {
            sound.unloadAsync().catch(() => {});
          }
        });
      } catch (e) {
        console.log('iOS native audio play failed:', e);
      }
    }
  } else {
    // 안드로이드에서는 원격 WAV 재생 시 발생할 수 있는 ExoPlayer/MediaPlayer 네이티브 크래시를 원천 방지하기 위해 재생하지 않음
    console.log('Android audio play bypassed for stability.');
  }
};

/**
 * 진동 피드백을 발생시킵니다. (크로스 플랫폼 호환)
 */
export const triggerHaptic = async (type: 'success' | 'warning' | 'light' | 'medium') => {
  if (Platform.OS === 'web') {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        if (type === 'success') {
          navigator.vibrate([80, 50, 80]);
        } else if (type === 'warning') {
          navigator.vibrate([150, 100, 150]);
        } else if (type === 'medium') {
          navigator.vibrate(50);
        } else {
          navigator.vibrate(20);
        }
      } catch (e) {
        console.warn('Web vibration failed:', e);
      }
    }
  } else {
    // 안드로이드 및 iOS 실기기에서 100% 안정적으로 작동하며 크래시 위험이 없는 리액트 네이티브 표준 Vibration API 적용
    try {
      if (type === 'success') {
        Vibration.vibrate([0, 80, 50, 80]);
      } else if (type === 'warning') {
        Vibration.vibrate([0, 150, 100, 150]);
      } else if (type === 'medium') {
        Vibration.vibrate(50);
      } else {
        // light 피드백: 아주 짧은 진동(15ms)
        Vibration.vibrate(15);
      }
    } catch (e) {
      console.warn('Native vibration failed:', e);
    }
  }
};
