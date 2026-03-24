import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import type { FoodPreferences, SpicyLevel } from '../types';

// 기본 취향 값
export const DEFAULT_PREFERENCES: FoodPreferences = {
  favorites: [],
  allergies: [],
  dietaryRestrictions: [],
  spicyLevel: 3,
};

// 알레르기 옵션 목록
export const ALLERGY_OPTIONS = [
  '우유', '계란', '땅콩', '대두', '밀', '갑각류',
  '생선', '견과류', '조개류', '메밀', '복숭아', '토마토',
];

// 식이 제한 옵션
export const DIET_OPTIONS = [
  '채식', '비건', '할랄', '저탄수화물', '글루텐프리', '저염식',
];

// 취향 불러오기
export async function getPreferences(userId: string): Promise<FoodPreferences> {
  const ref = doc(db, 'users', userId);
  const snap = await getDoc(ref);

  if (snap.exists() && snap.data().preferences) {
    return snap.data().preferences as FoodPreferences;
  }
  return DEFAULT_PREFERENCES;
}

// 취향 저장하기
export async function savePreferences(userId: string, preferences: FoodPreferences): Promise<void> {
  const ref = doc(db, 'users', userId);
  await setDoc(ref, { preferences }, { merge: true });
}
