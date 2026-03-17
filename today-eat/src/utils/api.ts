import { FirebaseError } from 'firebase/app';

// Cloud Functions 에러를 사용자 친화적 메시지로 변환
export function getErrorMessage(error: unknown): string {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case 'functions/unauthenticated':
        return '로그인이 필요합니다.';
      case 'functions/invalid-argument':
        return '입력값을 확인해주세요.';
      case 'functions/resource-exhausted':
        return '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.';
      case 'functions/unavailable':
        return '서버에 연결할 수 없습니다. 네트워크를 확인해주세요.';
      case 'functions/internal':
        return '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
      default:
        return '알 수 없는 오류가 발생했습니다.';
    }
  }

  if (error instanceof Error) {
    if (error.message.includes('network')) {
      return '네트워크 연결을 확인해주세요.';
    }
    return error.message;
  }

  return '알 수 없는 오류가 발생했습니다.';
}

// 재시도 래퍼 (exponential backoff)
export async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3
): Promise<T> {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      const isRetryable =
        error instanceof FirebaseError &&
        ['functions/unavailable', 'functions/resource-exhausted'].includes(error.code);

      if (!isRetryable || attempt === maxRetries - 1) {
        throw error;
      }

      // Exponential backoff: 1s → 2s → 4s
      await new Promise((resolve) =>
        setTimeout(resolve, Math.pow(2, attempt) * 1000)
      );
    }
  }

  throw new Error('최대 재시도 횟수를 초과했습니다.');
}
