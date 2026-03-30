import { onCall, HttpsError } from "firebase-functions/v2/https";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Gemini 모델명 (한 곳에서 관리)
const GEMINI_MODEL = "gemini-2.5-flash";

// Gemini API 키는 functions/.env 파일에서 로드
function getGeminiKey(): string {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    throw new HttpsError(
      "failed-precondition",
      "Gemini API 키가 설정되지 않았습니다."
    );
  }
  return key;
}

// 메뉴 추천 함수
export const recommendMenu = onCall(
  { invoker: "public" },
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
    if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
      throw new HttpsError(
        "invalid-argument",
        "재료 목록이 필요합니다."
      );
    }
    if (ingredients.length > 50) {
      throw new HttpsError(
        "invalid-argument",
        "재료는 최대 50개까지 입력할 수 있습니다."
      );
    }
    if (!ingredients.every((i: unknown) => typeof i === "string" && (i as string).length <= 50)) {
      throw new HttpsError(
        "invalid-argument",
        "재료 형식이 올바르지 않습니다."
      );
    }

    try {
      const genAI = new GoogleGenerativeAI(getGeminiKey());
      const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });

      const prompt = buildRecommendPrompt(ingredients, preferences, situation);
      const result = await model.generateContent(prompt);
      const text = result.response.text();

      // JSON 파싱 (```json ... ``` 감싸기 대응)
      const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      let parsed: unknown;
      try {
        parsed = JSON.parse(cleaned);
      } catch {
        console.error("AI 응답 JSON 파싱 실패:", cleaned);
        throw new HttpsError("internal", "AI 응답 형식이 올바르지 않습니다. 다시 시도해주세요.");
      }
      if (!Array.isArray(parsed)) {
        throw new HttpsError("internal", "AI 응답 형식이 올바르지 않습니다. 다시 시도해주세요.");
      }
      return { recommendations: parsed };
    } catch (error) {
      console.error("추천 오류:", error);
      if (error instanceof HttpsError) throw error;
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
  { invoker: "public" },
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
    if (menuName.length > 100) {
      throw new HttpsError(
        "invalid-argument",
        "메뉴 이름은 100자 이하여야 합니다."
      );
    }
    if (servings !== undefined && (typeof servings !== "number" || servings < 1 || servings > 10)) {
      throw new HttpsError(
        "invalid-argument",
        "인분 수는 1~10 사이여야 합니다."
      );
    }

    try {
      const genAI = new GoogleGenerativeAI(getGeminiKey());
      const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });

      const prompt = buildRecipePrompt(menuName, servings ?? 2);
      const result = await model.generateContent(prompt);
      const text = result.response.text();

      // JSON 파싱 (```json ... ``` 감싸기 대응)
      const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      let parsed: unknown;
      try {
        parsed = JSON.parse(cleaned);
      } catch {
        console.error("AI 응답 JSON 파싱 실패:", cleaned);
        throw new HttpsError("internal", "AI 응답 형식이 올바르지 않습니다. 다시 시도해주세요.");
      }
      if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
        throw new HttpsError("internal", "AI 응답 형식이 올바르지 않습니다. 다시 시도해주세요.");
      }
      return { recipe: parsed };
    } catch (error) {
      console.error("레시피 오류:", error);
      if (error instanceof HttpsError) throw error;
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

## 응답 형식 (반드시 JSON 배열로만 응답, 마크다운 코드블록 없이 순수 JSON만)
[
  {
    "name": "메뉴명",
    "description": "한줄 설명",
    "difficulty": "easy",
    "cookingTime": 30,
    "ingredients": ["필요 재료"],
    "matchRate": 80
  }
]`;
}

// 레시피 프롬프트 빌더
function buildRecipePrompt(menuName: string, servings: number): string {
  return `당신은 한국 가정식 전문 요리사입니다.

"${menuName}" ${servings}인분 레시피를 알려주세요.

## 응답 형식 (반드시 JSON으로만 응답, 마크다운 코드블록 없이 순수 JSON만)
{
  "menuName": "${menuName}",
  "servings": ${servings},
  "ingredients": [
    { "name": "재료명", "amount": "분량", "substitute": "대체재료 또는 null" }
  ],
  "steps": ["1단계 설명", "2단계 설명"],
  "tips": ["요리 팁"],
  "nutritionInfo": {
    "calories": 500,
    "protein": 20,
    "carbs": 60,
    "fat": 15
  }
}`;
}
