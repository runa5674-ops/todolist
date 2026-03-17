import type { Timestamp } from 'firebase/firestore';

// 매운맛 선호도
export type SpicyLevel = 1 | 2 | 3 | 4 | 5;

// 난이도 (내부값 영문, UI 표시용 매핑은 별도)
export type Difficulty = 'easy' | 'medium' | 'hard';

export const difficultyLabel: Record<Difficulty, string> = {
  easy: '쉬움',
  medium: '보통',
  hard: '어려움',
};

// 사용자 프로필
export interface UserProfile {
  uid: string;
  displayName: string;
  preferences: FoodPreferences;
  createdAt: Timestamp;
}

// 음식 취향
export interface FoodPreferences {
  favorites: string[];
  allergies: string[];
  dietaryRestrictions: string[];
  spicyLevel: SpicyLevel;
}

// 냉장고 재료 (Firestore 문서 내 배열로 저장 — 비용 최적화)
export interface Ingredient {
  name: string;
  category: string;
  addedAt: Timestamp;
}

// 메뉴 추천 결과
export interface MenuRecommendation {
  name: string;
  description: string;
  difficulty: Difficulty;
  cookingTime: number;       // 분 단위
  ingredients: string[];
  matchRate: number;         // 재료 매칭률 (0~100)
}

// 레시피
export interface Recipe {
  menuName: string;
  servings: number;
  ingredients: RecipeIngredient[];
  steps: string[];
  tips: string[];
  nutritionInfo?: NutritionInfo;
}

export interface RecipeIngredient {
  name: string;
  amount: string;
  substitute?: string;
}

// 영양 정보 (AI 추정치)
export interface NutritionInfo {
  calories: number;  // kcal
  protein: number;   // g
  carbs: number;     // g
  fat: number;       // g
}
