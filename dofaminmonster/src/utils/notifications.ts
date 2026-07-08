import { Platform } from 'react-native';

// 모바일 환경에서만 expo-notifications 지연 로딩
let Notifications: any = null;

if (Platform.OS !== 'web') {
  try {
    Notifications = require('expo-notifications');
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
  } catch (e) {
    console.warn('Failed to load expo-notifications:', e);
  }
}

/**
 * 알림 사용 권한을 요청합니다.
 * @returns 허용 여부 (boolean)
 */
export const requestNotificationPermission = async (): Promise<boolean> => {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const permission = await globalThis.Notification.requestPermission();
        return permission === 'granted';
      } catch (e) {
        console.warn('Web notification permission failed:', e);
        return false;
      }
    }
    return false;
  } else {
    if (!Notifications) return false;
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      return finalStatus === 'granted';
    } catch (e) {
      console.warn('Native notification permission request failed:', e);
      return false;
    }
  }
};

/**
 * 매일 지정된 시간에 로컬 푸시 알림을 예약합니다.
 * @param timeString "HH:MM" 형식의 시간 문자열 (예: "21:00")
 */
export const scheduleDailyReminder = async (timeString: string): Promise<boolean> => {
  const [hourStr, minStr] = timeString.split(':');
  const parsedHour = parseInt(hourStr, 10);
  const hour = isNaN(parsedHour) ? 21 : parsedHour;
  const parsedMin = parseInt(minStr, 10);
  const minute = isNaN(parsedMin) ? 0 : parsedMin;

  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && 'Notification' in window && globalThis.Notification.permission === 'granted') {
      try {
        new globalThis.Notification('🌱 도파 정화 시간 설정 완료', {
          body: `매일 ${timeString}에 정화 루틴 알람이 예약되었습니다.`,
        });
        return true;
      } catch (e) {
        console.warn('Web notification test failed:', e);
      }
    }
    return false;
  } else {
    if (!Notifications) return false;
    try {
      // 기존에 스케줄링된 알림을 모두 취소하여 중복 방지
      await Notifications.cancelAllScheduledNotificationsAsync();
      
      // 알림 스케줄러 등록
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🌱 도파 정화 시간!',
          body: '오늘의 정화 루틴을 체크하고 좀비가 된 도파를 구해주세요!',
          sound: true,
        },
        trigger: {
          hour,
          minute,
          repeats: true,
        },
      });
      return true;
    } catch (e) {
      console.warn('Native notification scheduling failed:', e);
      return false;
    }
  }
};

/**
 * 일반 리마인더 알림과 스마트 예방 알림을 일괄 취소 및 재예약 동기화합니다.
 */
export const syncNotifications = async (
  dailyEnabled: boolean,
  dailyTime: string,
  preventiveEnabled: boolean,
  preventiveTime: string
): Promise<boolean> => {
  const parseTime = (timeStr: string) => {
    const [hStr, mStr] = (timeStr || '').split(':');
    const h = parseInt(hStr, 10);
    const m = parseInt(mStr, 10);
    return {
      hour: isNaN(h) ? 20 : h,
      minute: isNaN(m) ? 0 : m,
    };
  };

  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && 'Notification' in window && globalThis.Notification.permission === 'granted') {
      try {
        let msg = '';
        if (dailyEnabled && preventiveEnabled) {
          msg = `매일 정화 알림(${dailyTime})과 스마트 예방 알림(${preventiveTime})이 모두 설정되었습니다.`;
        } else if (dailyEnabled) {
          msg = `매일 정화 알림(${dailyTime})이 설정되었습니다.`;
        } else if (preventiveEnabled) {
          msg = `스마트 예방 알림(${preventiveTime})이 설정되었습니다.`;
        } else {
          msg = '모든 푸시 알림이 해제되었습니다.';
        }
        new globalThis.Notification('🌱 알림 스케줄 동기화', { body: msg });
        return true;
      } catch (e) {
        console.warn('Web notification test failed:', e);
      }
    }
    return false;
  } else {
    if (!Notifications) return false;
    try {
      // 1. 모든 예약 알림 초기화
      await Notifications.cancelAllScheduledNotificationsAsync();

      // 2. 일반 리마인더 예약
      if (dailyEnabled) {
        const { hour, minute } = parseTime(dailyTime);
        await Notifications.scheduleNotificationAsync({
          content: {
            title: '🌱 도파 정화 시간!',
            body: '오늘의 정화 루틴을 체크하고 좀비가 된 도파를 구해주세요!',
            sound: true,
          },
          trigger: {
            hour,
            minute,
            repeats: true,
          },
        });
      }

      // 3. 스마트 예방 알림 예약
      if (preventiveEnabled) {
        const { hour, minute } = parseTime(preventiveTime);
        await Notifications.scheduleNotificationAsync({
          content: {
            title: '🍵 마음을 돌보는 시간',
            body: '곧 피로가 오거나 마음이 흐트러질 수 있는 시간입니다. 깊은 호흡을 하고 물 한 잔 마셔보세요.',
            sound: true,
          },
          trigger: {
            hour,
            minute,
            repeats: true,
          },
        });
      }

      return true;
    } catch (e) {
      console.warn('Native notification sync failed:', e);
      return false;
    }
  }
};

/**
 * 모든 로컬 푸시 알림 스케줄을 취소합니다.
 */
export const cancelAllReminders = async (): Promise<void> => {
  if (Platform.OS !== 'web' && Notifications) {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (e) {
      console.warn('Failed to cancel notifications:', e);
    }
  }
};
