import {
  collection,
  doc,
  addDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';

// 재료 카테고리 정의
export const CATEGORIES = [
  { key: 'vegetable', label: '채소', icon: '🥬' },
  { key: 'fruit', label: '과일', icon: '🍎' },
  { key: 'meat', label: '육류', icon: '🥩' },
  { key: 'seafood', label: '해산물', icon: '🐟' },
  { key: 'dairy', label: '유제품', icon: '🧀' },
  { key: 'grain', label: '곡물/면', icon: '🍚' },
  { key: 'seasoning', label: '양념/소스', icon: '🧂' },
  { key: 'other', label: '기타', icon: '📦' },
] as const;

export type CategoryKey = typeof CATEGORIES[number]['key'];

// Firestore에서 사용할 재료 타입
export interface FridgeItem {
  id: string;
  name: string;
  category: CategoryKey;
  userId: string;
  createdAt: Timestamp;
}

// 재료 추가
export async function addIngredient(userId: string, name: string, category: CategoryKey) {
  const ref = collection(db, 'ingredients');
  await addDoc(ref, {
    name: name.trim(),
    category,
    userId,
    createdAt: serverTimestamp(),
  });
}

// 재료 삭제
export async function deleteIngredient(ingredientId: string) {
  const ref = doc(db, 'ingredients', ingredientId);
  await deleteDoc(ref);
}

// 재료 목록 실시간 구독
export function subscribeIngredients(
  userId: string,
  callback: (items: FridgeItem[]) => void,
  onError?: (error: Error) => void,
) {
  const q = query(
    collection(db, 'ingredients'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: FridgeItem[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as FridgeItem[];
      callback(items);
    },
    (error) => {
      onError?.(error);
    },
  );
}
