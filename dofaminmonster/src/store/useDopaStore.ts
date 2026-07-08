import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

export interface Routine {
  id: string;
  name: string;
  weight: number; // 정화도 상승 수치 (예: 5, 10, 15)
  completed: boolean;
  createdAt: string;
  actualGained?: number; // 실제 정화도 획득 수치 (0 ~ weight)
}

export interface DopaHistoryEntry {
  id: string;
  timestamp: string;
  type: 'routine_complete' | 'routine_cancel' | 'resist' | 'succumb';
  description: string;
  change: number; // 변동 수치 (+5, -10 등)
  reason?: string; // 유혹 굴복 시 사유 추가
  note?: string;   // 유혹 굴복 시 구체적 메모 추가
}

export interface DailyScore {
  date: string;
  score: number;
  routinesTotal: number;
  routinesCompleted: number;
  succumbCount: number;
}

export interface RetiredDopa {
  id: string;
  name: string;
  retiredAt: string;
  level: number;
  purification: number;
  emoji: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  emoji: string;
  unlockedAt?: string; // 해금 시점 (undefined면 미해금)
  conditionDesc: string;
}

export interface DopaState {
  isHydrated: boolean;
  purification: number; // 0 ~ 100
  level: number;        // 레벨 (1 ~ )
  xp: number;           // 경험치 (0 ~ level * 100)
  theme: 'light' | 'dark'; // 테마
  routines: Routine[];
  history: DopaHistoryEntry[];
  dailyScores: DailyScore[]; // 일일 최종 점수 누적 통계
  notificationEnabled: boolean; // 푸시 알림 여부
  notificationTime: string;    // 푸시 알림 시간 ("HH:MM")
  lastResetDate: string; // YYYY-MM-DD 형식으로 기록하여 일일 리셋 판별
  
  // 고도화 스프린트 A 추가 상태
  streak: number;       // 현재 연속 정화 달성 일수
  maxStreak: number;    // 역대 최장 연속 정화 달성 일수
  triggerCounts: Record<string, number>; // 유혹 굴복 이유별 통계 카운터
  
  // 고도화 스프린트 B 추가 상태
  retiredDopas: RetiredDopa[];   // 명예의 전당 리스트
  unlockedDopas: string[];        // 도감 해제된 아바타 이름 리스트
  
  // 업적 배지 관련 상태
  badges: Badge[];
  recentlyUnlockedBadgeId: string | null;

  // 스마트 예방 알림 관련 상태
  preventiveEnabled: boolean;
  preventiveTime: string;
  
  // Actions
  addRoutine: (name: string, weight: number) => void;
  deleteRoutine: (id: string) => void;
  toggleRoutine: (id: string, actualGained?: number) => boolean; // 수행율 반영 가인수 추가
  resistTemptation: () => boolean;        // 레벨업 여부 반환
  succumbToTemptation: (reason: string, note?: string) => void; // 메모 기록 가인수 추가
  resetDailyIfNewDay: () => void;
  resetAllData: () => void;
  toggleTheme: () => void;
  setNotificationEnabled: (enabled: boolean) => void;
  setNotificationTime: (time: string) => void;
  setPreventiveEnabled: (enabled: boolean) => void;
  updatePreventiveTime: () => void;
  
  // 은퇴 및 도감 해제 액션
  retireCurrentDopa: (avatarName: string, emoji: string) => void;
  unlockDopa: (avatarName: string) => void;
  importData: (jsonData: string) => boolean;
  clearUnlockedBadgePopup: () => void;
}

// 헬퍼: 현재 날짜 문자열 (KST 기준)
const getTodayString = () => {
  const d = new Date();
  const offset = d.getTimezoneOffset() * 60000;
  const localISOTime = (new Date(d.getTime() - offset)).toISOString();
  return localISOTime.split('T')[0];
};

// 헬퍼: N일 전 날짜 구하기 (KST 기준)
const getPastDateString = (daysAgo: number) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const offset = d.getTimezoneOffset() * 60000;
  const localISOTime = (new Date(d.getTime() - offset)).toISOString();
  return localISOTime.split('T')[0];
};

// 헬퍼: 날짜 간격 계산 (local 타임존 안전 파싱)
const getDaysDifference = (date1Str: string, date2Str: string) => {
  const d1 = new Date(date1Str + 'T00:00:00');
  const d2 = new Date(date2Str + 'T00:00:00');
  const diffTime = d2.getTime() - d1.getTime();
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
};

// 헬퍼: 유혹 사유 번역 라벨
const getReasonLabel = (reason: string) => {
  const labels: Record<string, string> = {
    boredom: '지루함',
    stress: '스트레스',
    loneliness: '외로움/공허함',
    habit: '습관적 무의식',
    peer_pressure: '주변 영향'
  };
  return labels[reason] || reason;
};

export const INITIAL_BADGES: Badge[] = [
  { id: 'badge-1', name: '첫걸음 🌱', description: '첫 번째 정화 루틴을 성공적으로 완료했습니다.', emoji: '🌱', conditionDesc: '첫 루틴 완료' },
  { id: 'badge-2', name: '불굴의 이성 🛡️', description: '유혹을 이겨낸 횟수가 5회에 도달했습니다.', emoji: '🛡️', conditionDesc: '유혹 참아냄 5회' },
  { id: 'badge-3', name: '강철의 의지 🔥', description: '연속 정화(Streak) 7일을 성공적으로 이어갔습니다.', emoji: '🔥', conditionDesc: '7일 연속 정화' },
  { id: 'badge-4', name: '진정한 군주 👑', description: '도파를 레벨 5로 성장시키고 명예롭게 졸업시켰습니다.', emoji: '👑', conditionDesc: '레벨 5 졸업 달성' },
  { id: 'badge-5', name: '도파 수집가 📚', description: '도감에 등록된 도파가 5종을 초과했습니다.', emoji: '📚', conditionDesc: '도감 5종 이상 해금' }
];

const checkAndUnlockBadges = (state: DopaState, updatedFields: Partial<DopaState>): Partial<DopaState> => {
  const currentBadges = updatedFields.badges || state.badges || [];
  const currentHistory = updatedFields.history || state.history || [];
  const currentStreak = updatedFields.streak !== undefined ? updatedFields.streak : state.streak;
  const currentUnlockedDopas = updatedFields.unlockedDopas || state.unlockedDopas || [];
  const currentRetiredDopas = updatedFields.retiredDopas || state.retiredDopas || [];

  let newlyUnlockedBadgeId: string | null = state.recentlyUnlockedBadgeId || null;
  let changed = false;

  const nextBadges = currentBadges.map((badge) => {
    if (badge.unlockedAt) return badge;

    let shouldUnlock = false;
    if (badge.id === 'badge-1') {
      shouldUnlock = currentHistory.some((h) => h.type === 'routine_complete');
    } else if (badge.id === 'badge-2') {
      const resistCount = currentHistory.filter((h) => h.type === 'resist' && h.description.includes('참아냈습니다')).length;
      shouldUnlock = resistCount >= 5;
    } else if (badge.id === 'badge-3') {
      shouldUnlock = currentStreak >= 7;
    } else if (badge.id === 'badge-4') {
      shouldUnlock = currentRetiredDopas.length > 0;
    } else if (badge.id === 'badge-5') {
      shouldUnlock = currentUnlockedDopas.length >= 5;
    }

    if (shouldUnlock) {
      changed = true;
      newlyUnlockedBadgeId = badge.id;
      return { ...badge, unlockedAt: new Date().toISOString() };
    }
    return badge;
  });

  if (changed) {
    return {
      badges: nextBadges,
      recentlyUnlockedBadgeId: newlyUnlockedBadgeId
    };
  }
  return {};
};

export const useDopaStore = create<DopaState>()(
  persist(
    (set, get) => ({
      isHydrated: false,
      purification: 50, // 시작은 보통 상태 (50)
      level: 1,
      xp: 0,
      theme: 'dark',
      routines: [
        { id: '1', name: '책 10페이지 읽기', weight: 10, completed: false, createdAt: new Date().toISOString() },
        { id: '2', name: '가벼운 스트레칭', weight: 5, completed: false, createdAt: new Date().toISOString() },
        { id: '3', name: '코딩 학습 1시간', weight: 15, completed: false, createdAt: new Date().toISOString() }
      ],
      history: [],
      // 초기 모의 데이터 7일치 적재 (차트 시각화용)
      dailyScores: [
        { date: getPastDateString(7), score: 40, routinesTotal: 3, routinesCompleted: 1, succumbCount: 1 },
        { date: getPastDateString(6), score: 55, routinesTotal: 3, routinesCompleted: 2, succumbCount: 0 },
        { date: getPastDateString(5), score: 45, routinesTotal: 3, routinesCompleted: 1, succumbCount: 2 },
        { date: getPastDateString(4), score: 70, routinesTotal: 3, routinesCompleted: 3, succumbCount: 0 },
        { date: getPastDateString(3), score: 65, routinesTotal: 3, routinesCompleted: 2, succumbCount: 1 },
        { date: getPastDateString(2), score: 85, routinesTotal: 3, routinesCompleted: 3, succumbCount: 0 },
        { date: getPastDateString(1), score: 75, routinesTotal: 3, routinesCompleted: 2, succumbCount: 0 },
      ],
      notificationEnabled: false,
      notificationTime: '21:00',
      preventiveEnabled: false,
      preventiveTime: '21:00',
      lastResetDate: getTodayString(),
      
      // 고도화 스프린트 A 초기 상태
      streak: 3, // 초기 모의 스트릭 제공
      maxStreak: 5,
      triggerCounts: {
        boredom: 4,
        stress: 2,
        loneliness: 1,
        habit: 6,
        peer_pressure: 1
      },
      
      // 고도화 스프린트 B 초기 상태 (모의 졸업 정보 및 기본 도감 해제 제공)
      retiredDopas: [
        {
          id: 'mock-retired-1',
          name: '왕좌에 앉은 영광의 군주 도파 👑',
          retiredAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(), // 10일 전 은퇴
          level: 5,
          purification: 75,
          emoji: '👑'
        }
      ],
      unlockedDopas: [
        '평온한 신비의 알 🥚',
        '평온한 곰돌이 아기 도파 🧸',
        '호기심 가득한 냥이 도파 🐱',
        '학문과 사색에 잠긴 현자 도파 🧙‍♂️',
        '왕좌에 앉은 영광의 군주 도파 👑'
      ],

      // 업적 배지 관련 초기 상태
      badges: INITIAL_BADGES.map(b => {
        if (b.id === 'badge-4') return { ...b, unlockedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString() };
        if (b.id === 'badge-5') return { ...b, unlockedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString() };
        return b;
      }),
      recentlyUnlockedBadgeId: null,

      addRoutine: (name, weight) => {
        const newRoutine: Routine = {
          id: `${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          name,
          weight,
          completed: false,
          createdAt: new Date().toISOString()
        };
        set((state) => ({
          routines: [...(state.routines || []), newRoutine]
        }));
      },

      deleteRoutine: (id) => {
        set((state) => {
          const routinesList = state.routines || [];
          const target = routinesList.find(r => r.id === id);
          let purificationOffset = 0;
          let xpOffset = 0;
          if (target && target.completed) {
            purificationOffset = -(target.actualGained ?? target.weight);
            xpOffset = -(target.weight * 10);
          }

          const nextPurification = Math.max(0, Math.min(100, state.purification + purificationOffset));
          const nextXp = Math.max(0, state.xp + xpOffset);
          
          return {
            routines: routinesList.filter((r) => r.id !== id),
            purification: nextPurification,
            xp: nextXp
          };
        });
      },

      toggleRoutine: (id, actualGainedValue) => {
        let leveledUp = false;
        set((state) => {
          let change = 0;
          let description = '';
          let xpChange = 0;
          
          const routinesList = state.routines || [];
          const updatedRoutines = routinesList.map((r) => {
            if (r.id === id) {
              const nextCompleted = !r.completed;
              if (nextCompleted) {
                const gained = actualGainedValue !== undefined 
                  ? actualGainedValue 
                  : Math.min(r.weight, 100 - state.purification);
                
                change = gained;
                xpChange = Math.round((gained / r.weight) * (r.weight * 10));
                if (isNaN(xpChange)) xpChange = r.weight * 10;
                
                description = `루틴 완료: [${r.name}] (+${gained})`;
                return { ...r, completed: true, actualGained: gained };
              } else {
                const gained = r.actualGained ?? r.weight;
                change = -gained;
                xpChange = -Math.round((gained / r.weight) * (r.weight * 10));
                if (isNaN(xpChange)) xpChange = -(r.weight * 10);
                
                description = `루틴 완료 취소: [${r.name}]`;
                return { ...r, completed: false, actualGained: undefined };
              }
            }
            return r;
          });

          const nextPurification = Math.max(0, Math.min(100, state.purification + change));
          
          let nextLevel = state.level;
          let nextXp = state.xp + xpChange;
          
          if (xpChange > 0) {
            while (nextXp >= nextLevel * 100) {
              nextXp -= nextLevel * 100;
              nextLevel += 1;
              leveledUp = true;
            }
          } else {
            nextXp = Math.max(0, nextXp);
          }

          const newHistoryEntry: DopaHistoryEntry = {
            id: Math.random().toString(36).substring(2, 9),
            timestamp: new Date().toISOString(),
            type: change > 0 ? 'routine_complete' : 'routine_cancel',
            description,
            change
          };

          const nextHistory = [newHistoryEntry, ...(state.history || [])].slice(0, 50);

          const updatedState = {
            routines: updatedRoutines,
            purification: nextPurification,
            level: nextLevel,
            xp: nextXp,
            history: nextHistory
          };

          const badgeUpdates = checkAndUnlockBadges(state, updatedState);

          return {
            ...updatedState,
            ...badgeUpdates
          };
        });
        return leveledUp;
      },

      resistTemptation: () => {
        let leveledUp = false;
        set((state) => {
          const change = 5;
          const nextPurification = Math.min(100, state.purification + change);
          
          const xpChange = 30;
          let nextLevel = state.level;
          let nextXp = state.xp + xpChange;
          
          while (nextXp >= nextLevel * 100) {
            nextXp -= nextLevel * 100;
            nextLevel += 1;
            leveledUp = true;
          }

          const newHistoryEntry: DopaHistoryEntry = {
            id: Math.random().toString(36).substring(2, 9),
            timestamp: new Date().toISOString(),
            type: 'resist',
            description: '유혹을 참아냈습니다! (+5)',
            change
          };

          const nextHistory = [newHistoryEntry, ...(state.history || [])].slice(0, 50);

          const updatedState = {
            purification: nextPurification,
            level: nextLevel,
            xp: nextXp,
            history: nextHistory
          };

          const badgeUpdates = checkAndUnlockBadges(state, updatedState);

          return {
            ...updatedState,
            ...badgeUpdates
          };
        });
        return leveledUp;
      },

      succumbToTemptation: (reason, note) => {
        set((state) => {
          const change = -10;
          const nextPurification = Math.max(0, state.purification + change);
          
          const xpChange = -50;
          const nextXp = Math.max(0, state.xp + xpChange);

          const description = note 
            ? `유혹에 굴복: [${getReasonLabel(reason)}] (${note}) (-10)`
            : `유혹에 굴복: [${getReasonLabel(reason)}] (-10)`;

          const newHistoryEntry: DopaHistoryEntry = {
            id: Math.random().toString(36).substring(2, 9),
            timestamp: new Date().toISOString(),
            type: 'succumb',
            description,
            change,
            reason,
            note
          };

          const nextTriggerCounts = {
            ...(state.triggerCounts || {}),
            [reason]: ((state.triggerCounts && state.triggerCounts[reason]) || 0) + 1
          };

          const nextHistory = [newHistoryEntry, ...(state.history || [])].slice(0, 50);

          const updatedState = {
            purification: nextPurification,
            xp: nextXp,
            triggerCounts: nextTriggerCounts,
            history: nextHistory
          };

          const badgeUpdates = checkAndUnlockBadges(state, updatedState);

          return {
            ...updatedState,
            ...badgeUpdates
          };
        });

        // 굴복 기록 추가 후 예방 알림 시간 자동 갱신
        get().updatePreventiveTime();
      },

      resetDailyIfNewDay: () => {
        const today = getTodayString();
        const state = get();
        if (state.lastResetDate !== today) {
          const daysPassed = getDaysDifference(state.lastResetDate, today);
          
          let nextStreak = state.streak;
          let nextPurification = state.purification;
          let nextXp = state.xp;
          const updatedDailyScores = [...(state.dailyScores || [])];
          const routinesList = state.routines || [];
          const historyList = state.history || [];
          
          if (daysPassed === 1) {
            const completedRoutines = routinesList.filter(r => r.completed);
            if (completedRoutines.length > 0) {
              nextStreak += 1;
            } else {
              nextStreak = 0;
              nextPurification = Math.max(0, nextPurification - 10);
              nextXp = Math.max(0, nextXp - 20);
            }
            
            const yesterday = state.lastResetDate;
            const succumbCount = historyList.filter(h => h.type === 'succumb' && h.timestamp.startsWith(yesterday)).length;
            
            updatedDailyScores.push({ 
              date: yesterday, 
              score: state.purification,
              routinesTotal: routinesList.length,
              routinesCompleted: completedRoutines.length,
              succumbCount
            });
          } else if (daysPassed > 1) {
            nextStreak = 0;
            
            const lastActiveDate = state.lastResetDate;
            const completedCount = routinesList.filter(r => r.completed).length;
            const succumbCount = historyList.filter(h => h.type === 'succumb' && h.timestamp.startsWith(lastActiveDate)).length;
            
            if (!updatedDailyScores.some(s => s.date === lastActiveDate)) {
              updatedDailyScores.push({ 
                date: lastActiveDate, 
                score: state.purification,
                routinesTotal: routinesList.length,
                routinesCompleted: completedCount,
                succumbCount
              });
            }
            
            const penalty = daysPassed * 10;
            const xpPenalty = daysPassed * 20;
            nextPurification = Math.max(0, nextPurification - penalty);
            nextXp = Math.max(0, nextXp - xpPenalty);
            
            for (let i = 1; i <= daysPassed; i++) {
              const missedDate = getPastDateString(daysPassed - i);
              if (missedDate !== today && missedDate !== lastActiveDate) {
                updatedDailyScores.push({ 
                  date: missedDate, 
                  score: nextPurification,
                  routinesTotal: routinesList.length,
                  routinesCompleted: 0,
                  succumbCount: 0
                });
              }
            }
          }
          
          const trimmedDailyScores = updatedDailyScores.slice(-30);
          const resetRoutines = routinesList.map(r => ({ ...r, completed: false, actualGained: undefined }));
          
          set({
            routines: resetRoutines,
            lastResetDate: today,
            dailyScores: trimmedDailyScores,
            streak: nextStreak,
            maxStreak: Math.max(state.maxStreak, nextStreak),
            purification: nextPurification,
            xp: nextXp
          });
        }
      },

      resetAllData: () => {
        set((state) => ({
          purification: 50,
          level: 1,
          xp: 0,
          theme: state.theme,
          routines: [
            { id: '1', name: '책 10페이지 읽기', weight: 10, completed: false, createdAt: new Date().toISOString() },
            { id: '2', name: '가벼운 스트레칭', weight: 5, completed: false, createdAt: new Date().toISOString() },
            { id: '3', name: '코딩 학습 1시간', weight: 15, completed: false, createdAt: new Date().toISOString() }
          ],
          history: [],
          dailyScores: [
            { date: getPastDateString(7), score: 40, routinesTotal: 3, routinesCompleted: 1, succumbCount: 1 },
            { date: getPastDateString(6), score: 55, routinesTotal: 3, routinesCompleted: 2, succumbCount: 0 },
            { date: getPastDateString(5), score: 45, routinesTotal: 3, routinesCompleted: 1, succumbCount: 2 },
            { date: getPastDateString(4), score: 70, routinesTotal: 3, routinesCompleted: 3, succumbCount: 0 },
            { date: getPastDateString(3), score: 65, routinesTotal: 3, routinesCompleted: 2, succumbCount: 1 },
            { date: getPastDateString(2), score: 85, routinesTotal: 3, routinesCompleted: 3, succumbCount: 0 },
            { date: getPastDateString(1), score: 75, routinesTotal: 3, routinesCompleted: 2, succumbCount: 0 },
          ],
          notificationEnabled: false,
          notificationTime: '21:00',
          preventiveEnabled: false,
          preventiveTime: '21:00',
          lastResetDate: getTodayString(),
          
          streak: 0,
          maxStreak: 0,
          triggerCounts: {
            boredom: 0,
            stress: 0,
            loneliness: 0,
            habit: 0,
            peer_pressure: 0
          },
          retiredDopas: [],
          unlockedDopas: ['평온한 신비의 알 🥚'],
          badges: INITIAL_BADGES.map(b => ({ ...b, unlockedAt: undefined })),
          recentlyUnlockedBadgeId: null
        }));
      },

      toggleTheme: () => {
        set((state) => ({
          theme: state.theme === 'dark' ? 'light' : 'dark'
        }));
      },

      setNotificationEnabled: (enabled) => {
        set({ notificationEnabled: enabled });
      },

      setNotificationTime: (time) => {
        set({ notificationTime: time });
      },

      setPreventiveEnabled: (enabled) => {
        set({ preventiveEnabled: enabled });
      },

      updatePreventiveTime: () => {
        set((state) => {
          const succumbEntries = state.history.filter(h => h.type === 'succumb');
          if (succumbEntries.length === 0) {
            return { preventiveTime: '21:00' }; // 기본값: 21시 (10시 굴복에 대응)
          }

          const hourCounts: Record<number, number> = {};
          succumbEntries.forEach(entry => {
            try {
              const date = new Date(entry.timestamp);
              const hour = date.getHours();
              hourCounts[hour] = (hourCounts[hour] || 0) + 1;
            } catch (e) {}
          });

          let peakHour = 22;
          let maxCount = 0;
          Object.entries(hourCounts).forEach(([h, count]) => {
            const hourNum = parseInt(h, 10);
            if (count > maxCount) {
              maxCount = count;
              peakHour = hourNum;
            }
          });

          // 1시간 전 예방 알람 (0시는 23시로)
          const preventHour = peakHour === 0 ? 23 : peakHour - 1;
          const timeStr = `${String(preventHour).padStart(2, '0')}:00`;
          return { preventiveTime: timeStr };
        });
      },

      retireCurrentDopa: (avatarName, emoji) => {
        set((state) => {
          const newRetired: RetiredDopa = {
            id: `${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            name: avatarName,
            retiredAt: new Date().toISOString(),
            level: state.level,
            purification: state.purification,
            emoji: emoji
          };

          const newHistoryEntry: DopaHistoryEntry = {
            id: Math.random().toString(36).substring(2, 9),
            timestamp: new Date().toISOString(),
            type: 'resist',
            description: `👑 명예의 전당 등록: [${avatarName}] 졸업 완료!`,
            change: 0
          };

          const nextRetired = [newRetired, ...(state.retiredDopas || [])];
          const nextHistory = [newHistoryEntry, ...(state.history || [])].slice(0, 50);

          const updatedState = {
            purification: 50,
            level: 1,
            xp: 0,
            retiredDopas: nextRetired,
            history: nextHistory
          };

          const badgeUpdates = checkAndUnlockBadges(state, updatedState);

          return {
            ...updatedState,
            ...badgeUpdates
          };
        });
      },

      unlockDopa: (avatarName) => {
        set((state) => {
          const unlockedList = state.unlockedDopas || [];
          if (unlockedList.includes(avatarName)) {
            return {};
          }
          const nextUnlocked = [...unlockedList, avatarName];
          const updatedState = {
            unlockedDopas: nextUnlocked
          };

          const badgeUpdates = checkAndUnlockBadges(state, updatedState);

          return {
            ...updatedState,
            ...badgeUpdates
          };
        });
      },

      importData: (jsonData) => {
        try {
          const data = JSON.parse(jsonData);
          
          if (typeof data.purification !== 'number' || data.purification < 0 || data.purification > 100) return false;
          if (typeof data.level !== 'number' || data.level <= 0) return false;
          if (typeof data.xp !== 'number' || data.xp < 0) return false;
          if (!Array.isArray(data.routines)) return false;
          if (!Array.isArray(data.history)) return false;
          if (!Array.isArray(data.dailyScores)) return false;
          if (typeof data.streak !== 'number') return false;
          if (typeof data.maxStreak !== 'number') return false;
          if (!data.triggerCounts || typeof data.triggerCounts !== 'object') return false;
          if (!Array.isArray(data.retiredDopas)) return false;
          if (!Array.isArray(data.unlockedDopas)) return false;
          if (!Array.isArray(data.badges)) return false;

          const validRoutines = data.routines.every((r: any) => 
            typeof r.id === 'string' && 
            typeof r.name === 'string' && 
            typeof r.weight === 'number' && 
            typeof r.completed === 'boolean' &&
            typeof r.createdAt === 'string'
          );
          if (!validRoutines) return false;

          const validHistory = data.history.every((h: any) =>
            typeof h.id === 'string' &&
            typeof h.timestamp === 'string' &&
            ['routine_complete', 'routine_cancel', 'resist', 'succumb'].includes(h.type) &&
            typeof h.description === 'string' &&
            typeof h.change === 'number'
          );
          if (!validHistory) return false;

          const validDailyScores = data.dailyScores.every((s: any) =>
            typeof s.date === 'string' &&
            typeof s.score === 'number' &&
            typeof s.routinesTotal === 'number' &&
            typeof s.routinesCompleted === 'number' &&
            typeof s.succumbCount === 'number'
          );
          if (!validDailyScores) return false;

          const validRetiredDopas = data.retiredDopas.every((d: any) =>
            typeof d.id === 'string' &&
            typeof d.name === 'string' &&
            typeof d.retiredAt === 'string' &&
            typeof d.level === 'number' &&
            typeof d.purification === 'number' &&
            typeof d.emoji === 'string'
          );
          if (!validRetiredDopas) return false;

          const validUnlockedDopas = data.unlockedDopas.every((u: any) =>
            typeof u === 'string'
          );
          if (!validUnlockedDopas) return false;

          const validBadges = data.badges.every((b: any) =>
            typeof b.id === 'string' &&
            typeof b.name === 'string' &&
            typeof b.description === 'string' &&
            typeof b.emoji === 'string' &&
            typeof b.conditionDesc === 'string' &&
            (b.unlockedAt === undefined || typeof b.unlockedAt === 'string' || b.unlockedAt === null)
          );
          if (!validBadges) return false;

          set({
            purification: data.purification,
            level: data.level,
            xp: data.xp,
            routines: data.routines,
            history: data.history,
            dailyScores: data.dailyScores,
            streak: data.streak,
            maxStreak: data.maxStreak,
            triggerCounts: data.triggerCounts,
            retiredDopas: data.retiredDopas,
            unlockedDopas: data.unlockedDopas,
            badges: data.badges,
            preventiveEnabled: data.preventiveEnabled !== undefined ? data.preventiveEnabled : false,
            preventiveTime: data.preventiveTime !== undefined ? data.preventiveTime : '21:00',
            lastResetDate: data.lastResetDate || getTodayString()
          });
          return true;
        } catch (e) {
          return false;
        }
      },

      clearUnlockedBadgePopup: () => {
        set({ recentlyUnlockedBadgeId: null });
      }
    }),
    {
      name: 'dopa-detox-storage',
      storage: createJSONStorage(() => 
        Platform.OS === 'web' ? window.localStorage : AsyncStorage
      ),
      onRehydrateStorage: (state) => {
        return (hydratedState, error) => {
          if (error) {
            console.log('Hydration error:', error);
          } else if (hydratedState) {
            // 구버전 스토리지 데이터 마이그레이션 및 기본값 누락 방지 안정성 확보
            if (!hydratedState.routines) hydratedState.routines = [];
            if (!hydratedState.history) hydratedState.history = [];
            if (!hydratedState.dailyScores) hydratedState.dailyScores = [];
            if (!hydratedState.triggerCounts) {
              hydratedState.triggerCounts = {
                boredom: 0,
                stress: 0,
                loneliness: 0,
                habit: 0,
                peer_pressure: 0
              };
            }
            if (!hydratedState.retiredDopas) hydratedState.retiredDopas = [];
            if (!hydratedState.unlockedDopas) hydratedState.unlockedDopas = ['평온한 신비의 알 🥚'];
            if (!hydratedState.badges) {
              hydratedState.badges = INITIAL_BADGES.map(b => ({ ...b, unlockedAt: undefined }));
            }
            if (hydratedState.purification === undefined) hydratedState.purification = 50;
            if (hydratedState.level === undefined) hydratedState.level = 1;
            if (hydratedState.xp === undefined) hydratedState.xp = 0;
            if (hydratedState.streak === undefined) hydratedState.streak = 0;
            if (hydratedState.maxStreak === undefined) hydratedState.maxStreak = 0;
            
            hydratedState.isHydrated = true;
          }
          useDopaStore.setState({ isHydrated: true });
        };
      }
    }
  )
);
