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
}

export interface DopaState {
  purification: number; // 0 ~ 100
  routines: Routine[];
  history: DopaHistoryEntry[];
  lastResetDate: string; // YYYY-MM-DD 형식으로 기록하여 일일 리셋 판별
  
  // Actions
  addRoutine: (name: string, weight: number) => void;
  deleteRoutine: (id: string) => void;
  toggleRoutine: (id: string) => void;
  resistTemptation: () => void;
  succumbToTemptation: () => void;
  resetDailyIfNewDay: () => void;
  resetAllData: () => void;
}

// 헬퍼: 현재 날짜 문자열 (KST 기준)
const getTodayString = () => {
  const d = new Date();
  // 로컬 타임존 반영
  const offset = d.getTimezoneOffset() * 60000;
  const localISOTime = (new Date(d.getTime() - offset)).toISOString();
  return localISOTime.split('T')[0];
};

export const useDopaStore = create<DopaState>()(
  persist(
    (set, get) => ({
      purification: 50, // 시작은 보통 상태 (50)
      routines: [
        { id: '1', name: '책 10페이지 읽기', weight: 10, completed: false, createdAt: new Date().toISOString() },
        { id: '2', name: '가벼운 스트레칭', weight: 5, completed: false, createdAt: new Date().toISOString() },
        { id: '3', name: '코딩 학습 1시간', weight: 15, completed: false, createdAt: new Date().toISOString() }
      ],
      history: [],
      lastResetDate: getTodayString(),

      addRoutine: (name, weight) => {
        const newRoutine: Routine = {
          id: `${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          name,
          weight,
          completed: false,
          createdAt: new Date().toISOString()
        };
        set((state) => ({
          routines: [...state.routines, newRoutine]
        }));
      },

      deleteRoutine: (id) => {
        set((state) => {
          // 삭제하려는 루틴이 완료 상태였다면, 실제 정화도 획득량만큼 회수(감소)
          const target = state.routines.find(r => r.id === id);
          let purificationOffset = 0;
          if (target && target.completed) {
            purificationOffset = -(target.actualGained ?? target.weight);
          }

          const nextPurification = Math.max(0, Math.min(100, state.purification + purificationOffset));
          
          return {
            routines: state.routines.filter((r) => r.id !== id),
            purification: nextPurification
          };
        });
      },

      toggleRoutine: (id) => {
        set((state) => {
          let change = 0;
          let description = '';
          const updatedRoutines = state.routines.map((r) => {
            if (r.id === id) {
              const nextCompleted = !r.completed;
              if (nextCompleted) {
                // 완료 시: 100을 넘지 않는 선에서 실제 획득한 수치 계산
                const nextPurification = Math.min(100, state.purification + r.weight);
                const actualGained = nextPurification - state.purification;
                change = actualGained;
                description = `루틴 완료: [${r.name}]`;
                return { ...r, completed: true, actualGained };
              } else {
                // 완료 취소 시: 실제 획득했던 수치만큼 차감
                const actualGained = r.actualGained ?? r.weight;
                change = -actualGained;
                description = `루틴 완료 취소: [${r.name}]`;
                return { ...r, completed: false, actualGained: undefined };
              }
            }
            return r;
          });

          const nextPurification = Math.max(0, Math.min(100, state.purification + change));
          const newHistoryEntry: DopaHistoryEntry = {
            id: Math.random().toString(36).substring(2, 9),
            timestamp: new Date().toISOString(),
            type: change > 0 ? 'routine_complete' : 'routine_cancel',
            description,
            change
          };

          return {
            routines: updatedRoutines,
            purification: nextPurification,
            history: [newHistoryEntry, ...state.history].slice(0, 50) // 최대 50개 기록 유지
          };
        });
      },

      resistTemptation: () => {
        set((state) => {
          const change = 5;
          const nextPurification = Math.min(100, state.purification + change);
          const newHistoryEntry: DopaHistoryEntry = {
            id: Math.random().toString(36).substring(2, 9),
            timestamp: new Date().toISOString(),
            type: 'resist',
            description: '유혹을 참아냈습니다! (+5)',
            change
          };
          return {
            purification: nextPurification,
            history: [newHistoryEntry, ...state.history].slice(0, 50)
          };
        });
      },

      succumbToTemptation: () => {
        set((state) => {
          const change = -10;
          const nextPurification = Math.max(0, state.purification + change);
          const newHistoryEntry: DopaHistoryEntry = {
            id: Math.random().toString(36).substring(2, 9),
            timestamp: new Date().toISOString(),
            type: 'succumb',
            description: '유혹에 굴복했습니다... (-10)',
            change
          };
          return {
            purification: nextPurification,
            history: [newHistoryEntry, ...state.history].slice(0, 50)
          };
        });
      },

      resetDailyIfNewDay: () => {
        const today = getTodayString();
        const state = get();
        if (state.lastResetDate !== today) {
          // 날짜가 바뀌었으면 오늘 완료한 루틴 상태 및 실제 획득 수치 초기화
          const resetRoutines = state.routines.map(r => ({ ...r, completed: false, actualGained: undefined }));
          set({
            routines: resetRoutines,
            lastResetDate: today
          });
        }
      },

      resetAllData: () => {
        set({
          purification: 50,
          routines: [
            { id: '1', name: '책 10페이지 읽기', weight: 10, completed: false, createdAt: new Date().toISOString() },
            { id: '2', name: '가벼운 스트레칭', weight: 5, completed: false, createdAt: new Date().toISOString() },
            { id: '3', name: '코딩 학습 1시간', weight: 15, completed: false, createdAt: new Date().toISOString() }
          ],
          history: [],
          lastResetDate: getTodayString()
        });
      }
    }),
    {
      name: 'dopa-detox-storage',
      storage: createJSONStorage(() => 
        typeof window !== 'undefined' ? window.localStorage : AsyncStorage
      )
    }
  )
);
