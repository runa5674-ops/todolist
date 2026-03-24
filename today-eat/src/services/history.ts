import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import type { MenuRecommendation } from '../types';

// 히스토리 아이템 타입
export interface HistoryItem {
  id: string;
  userId: string;
  menuName: string;
  description: string;
  ingredients: string[];
  matchRate: number;
  cookingTime: number;
  createdAt: Timestamp;
}

// 추천 결과를 히스토리에 저장
export async function saveToHistory(
  userId: string,
  menus: MenuRecommendation[],
): Promise<void> {
  const ref = collection(db, 'history');
  const promises = menus.map((menu) =>
    addDoc(ref, {
      userId,
      menuName: menu.name,
      description: menu.description,
      ingredients: menu.ingredients,
      matchRate: menu.matchRate,
      cookingTime: menu.cookingTime,
      createdAt: serverTimestamp(),
    }),
  );
  await Promise.all(promises);
}

// 히스토리 불러오기 (최근 30개)
export async function getHistory(userId: string): Promise<HistoryItem[]> {
  const q = query(
    collection(db, 'history'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(30),
  );
  const snap = await getDocs(q);
  return snap.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as HistoryItem[];
}
