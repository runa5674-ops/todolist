import { onCall, HttpsError } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Gemini API 키는 Cloud Functions Secret으로만 관리
const geminiApiKey = defineSecret("GEMINI_API_KEY");

// 메뉴 추천 함수
export const recommendMenu = onCall(
  { secrets: [geminiApiKey] },
  async (request) => {
    // 인증 확인
    if (!request.auth) {
      throw new HttpsError(
        "unauthenticated",
        "로그인이 필요합니다."
      );
    }

    const { ingredients, preferences, situation } = request.data;

    // 입력 검증
    if (!ingredients || !Array.isArray(ingredients)) {
      throw new HttpsError(
        "invalid-argument",
        "재료 목록이 필요합니다."
      );
    }

    try {
      const genAI = new GoogleGenerativeAI(geminiApiKey.value());
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

      const prompt = buildRecommendPrompt(ingredients, preferences, situation);
      const result = await model.generateContent(prompt);
      const text = result.response.text();

      return { recommendations: JSON.parse(text) };
    } catch (error) {
      if (error instanceof Error && error.message.includes("429")) {
        throw new HttpsError(
          "resource-exhausted",
          "요청이 너무 많습니다. 잠시 후 다시 시도해주세요."
        );
      }
      throw new HttpsError(
        "internal",
        "메뉴 추천 중 오류가 발생했습니다."
      );
    }
  }
);

// 레시피 조회 함수
export const getRecipe = onCall(
  { secrets: [geminiApiKey] },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError(
        "unauthenticated",
        "로그인이 필요합니다."
      );
    }

    const { menuName, servings } = request.data;

    if (!menuName || typeof menuName !== "string") {
      throw new HttpsError(
        "invalid-argument",
        "메뉴 이름이 필요합니다."
      );
    }

    try {
      const genAI = new GoogleGenerativeAI(geminiApiKey.value());
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

      const prompt = buildRecipePrompt(menuName, servings ?? 2);
      const result = await model.generateContent(prompt);
      const text = result.response.text();

      return { recipe: JSON.parse(text) };
    } catch (error) {
      if (error instanceof Error && error.message.includes("429")) {
        throw new HttpsError(
          "resource-exhausted",
          "요청이 너무 많습니다. 잠시 후 다시 시도해주세요."
        );
      }
      throw new HttpsError(
        "internal",
        "레시피 조회 중 오류가 발생했습니다."
      );
    }
  }
);

// 메뉴 추천 프롬프트 빌더
function buildRecommendPrompt(
  ingredients: string[],
  preferences?: { favorites?: string[]; allergies?: string[]; spicyLevel?: number },
  situation?: string
): string {
  return `당신은 한국 가정식 전문 요리사입니다.

아래 조건으로 메뉴 3가지를 추천해주세요.

## 보유 재료
${ingredients.join(", ")}

${preferences?.favorites?.length ? `## 선호 음식\n${preferences.favorites.join(", ")}` : ""}
${preferences?.allergies?.length ? `## 알레르기 (반드시 제외)\n${preferences.allergies.join(", ")}` : ""}
${preferences?.spicyLevel ? `## 매운맛 선호도: ${preferences.spicyLevel}/5` : ""}
${situation ? `## 상황: ${situation}` : ""}

## 응답 형식 (반드시 JSON 배열로만 응답)
[
  {
    "name": "메뉴명",
    "description": "한줄 설명",
    "difficulty": "쉬움|보통|어려움",
    "cookingTime": 소요시간(분),
    "ingredients": ["필요 재료"],
    "matchRate": 보유재료매칭률(0~100)
  }
]`;
}

// 레시피 프롬프트 빌더
function buildRecipePrompt(menuName: string, servings: number): string {
  return `당신은 한국 가정식 전문 요리사입니다.

"${menuName}" ${servings}인분 레시피를 알려주세요.

## 응답 형식 (반드시 JSON으로만 응답)
{
  "menuName": "${menuName}",
  "servings": ${servings},
  "ingredients": [
    { "name": "재료명", "amount": "분량", "substitute": "대체재료 또는 null" }
  ],
  "steps": ["1단계 설명", "2단계 설명"],
  "tips": ["요리 팁"],
  "nutritionInfo": {
    "calories": 예상칼로리(kcal),
    "protein": 단백질(g),
    "carbs": 탄수화물(g),
    "fat": 지방(g)
  }
}`;
}
