import { getFunctions, httpsCallable } from 'firebase/functions';
import app from './firebase';
import type { MenuRecommendation, Recipe } from '../types';

const functions = getFunctions(app, 'asia-northeast3');

// Cloud Functions를 통한 안전한 Gemini API 호출
// API 키는 서버(Cloud Functions)에서만 관리됨

interface RecommendRequest {
  ingredients: string[];
  preferences?: {
    favorites?: string[];
    allergies?: string[];
    spicyLevel?: number;
  };
  situation?: string;
}

interface RecipeRequest {
  menuName: string;
  servings?: number;
}

export async function recommendMenu(
  data: RecommendRequest
): Promise<MenuRecommendation[]> {
  const callable = httpsCallable<RecommendRequest, { recommendations: MenuRecommendation[] }>(
    functions,
    'recommendMenu'
  );
  const result = await callable(data);
  return result.data.recommendations;
}

export async function getRecipe(
  data: RecipeRequest
): Promise<Recipe> {
  const callable = httpsCallable<RecipeRequest, { recipe: Recipe }>(
    functions,
    'getRecipe'
  );
  const result = await callable(data);
  return result.data.recipe;
}
