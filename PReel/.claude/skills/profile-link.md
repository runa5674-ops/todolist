# Profile & Link SKILL - PReel 프로젝트 전용

## 개요
PReel에서 구직자는 프로필을 작성하고, 고유 링크(linkId)를 생성하여 공유한다.
프로필 작성은 회원가입 직후 필수로 진행되며, 이후 설정 화면에서 수정 가능하다.

---

## 프로필 작성 화면 구성

### 입력 필드
| 필드 | 타입 | 필수 | 제한 |
|------|------|------|------|
| 이름 | 텍스트 | O | 최대 20자 |
| 한줄소개 | 텍스트 | O | 최대 50자 |
| 직군 | 선택 (드롭다운/칩) | O | 미리 정의된 목록에서 선택 |
| 링크 ID | 텍스트 | O | 영문 소문자 + 숫자, 3~20자 |

### 직군 목록
```typescript
const JOB_CATEGORIES = [
  '개발',
  '디자인',
  '기획',
  '마케팅',
  '영업',
  '경영/사무',
  '미디어/콘텐츠',
  '교육',
  '기타',
] as const;

type JobCategory = typeof JOB_CATEGORIES[number];
```

---

## linkId 규칙 및 유효성 검사

```typescript
// linkId 유효성 검사 (영문 소문자 + 숫자만, 3~20자)
const isValidLinkId = (linkId: string): boolean => {
  const linkIdRegex = /^[a-z0-9]{3,20}$/;
  return linkIdRegex.test(linkId);
};

// linkId 입력 실시간 필터링 (허용되지 않는 문자 제거)
const sanitizeLinkId = (input: string): string => {
  return input.toLowerCase().replace(/[^a-z0-9]/g, '');
};

// 전체 프로필 유효성 검사
type ProfileValidationErrors = {
  name?: string;
  headline?: string;
  jobCategory?: string;
  linkId?: string;
};

const validateProfile = (
  name: string,
  headline: string,
  jobCategory: string,
  linkId: string
): ProfileValidationErrors => {
  const errors: ProfileValidationErrors = {};

  if (!name.trim()) {
    errors.name = '이름을 입력해주세요.';
  } else if (name.length > 20) {
    errors.name = '이름은 최대 20자까지 가능합니다.';
  }

  if (!headline.trim()) {
    errors.headline = '한줄소개를 입력해주세요.';
  } else if (headline.length > 50) {
    errors.headline = '한줄소개는 최대 50자까지 가능합니다.';
  }

  if (!jobCategory) {
    errors.jobCategory = '직군을 선택해주세요.';
  }

  if (!linkId) {
    errors.linkId = '링크 ID를 입력해주세요.';
  } else if (!isValidLinkId(linkId)) {
    errors.linkId = '영문 소문자와 숫자만 사용 가능합니다. (3~20자)';
  }

  return errors;
};
```

---

## linkId 중복 체크

```typescript
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/config/firebase';

// linkId가 이미 사용 중인지 확인
const checkLinkIdAvailable = async (linkId: string): Promise<boolean> => {
  const q = query(
    collection(db, 'users'),
    where('linkId', '==', linkId)
  );
  const snapshot = await getDocs(q);
  return snapshot.empty; // true = 사용 가능
};

// 중복 체크 결과 타입
type LinkIdCheckResult = {
  available: boolean;
  message: string;
};

const checkAndValidateLinkId = async (linkId: string): Promise<LinkIdCheckResult> => {
  // 형식 검사
  if (!isValidLinkId(linkId)) {
    return {
      available: false,
      message: '영문 소문자와 숫자만 사용 가능합니다. (3~20자)',
    };
  }

  // 중복 검사
  const isAvailable = await checkLinkIdAvailable(linkId);
  return {
    available: isAvailable,
    message: isAvailable ? '사용 가능한 링크입니다.' : '이미 사용 중인 링크입니다.',
  };
};
```

### 중복 체크 UX
- linkId 입력 필드 옆에 "중복 확인" 버튼 또는 디바운스 자동 체크
- 디바운스 사용 시 500ms 지연 후 체크 (매 입력마다 API 호출 방지)
- 결과를 초록색(사용 가능) / 빨간색(중복)으로 표시

```typescript
import { useState, useEffect } from 'react';

// 디바운스 중복 체크 훅
const useLinkIdCheck = (linkId: string) => {
  const [result, setResult] = useState<LinkIdCheckResult | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!linkId || linkId.length < 3) {
      setResult(null);
      return;
    }

    setChecking(true);
    const timer = setTimeout(async () => {
      const checkResult = await checkAndValidateLinkId(linkId);
      setResult(checkResult);
      setChecking(false);
    }, 500); // 500ms 디바운스

    return () => clearTimeout(timer);
  }, [linkId]);

  return { result, checking };
};
```

---

## 프로필 저장

```typescript
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/config/firebase';

const saveProfile = async (
  userId: string,
  name: string,
  headline: string,
  jobCategory: string,
  linkId: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    // 저장 직전 한번 더 중복 체크
    const isAvailable = await checkLinkIdAvailable(linkId);
    if (!isAvailable) {
      return { success: false, error: '이미 사용 중인 링크입니다.' };
    }

    await setDoc(doc(db, 'users', userId), {
      name,
      headline,
      jobCategory,
      linkId,
      profileLink: `preel.app/${linkId}`,
      videoCount: 0,
      createdAt: serverTimestamp(),
    });

    return { success: true };
  } catch (error) {
    return { success: false, error: '프로필 저장에 실패했습니다.' };
  }
};
```

---

## 프로필 수정

```typescript
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/config/firebase';

// 프로필 수정 (linkId는 변경 불가)
const updateProfile = async (
  userId: string,
  name: string,
  headline: string,
  jobCategory: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    await updateDoc(doc(db, 'users', userId), {
      name,
      headline,
      jobCategory,
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: '프로필 수정에 실패했습니다.' };
  }
};
```

> **중요:** linkId는 한번 설정하면 변경 불가. 고유 링크의 일관성을 위해 수정 화면에서 linkId 필드는 읽기 전용으로 표시한다.

---

## 고유 링크 복사

```typescript
import * as Clipboard from 'expo-clipboard';

// 링크 복사 기능
const copyProfileLink = async (linkId: string): Promise<void> => {
  const fullLink = `preel.app/${linkId}`;
  await Clipboard.setStringAsync(fullLink);
  // 복사 완료 토스트 메시지 표시
};
```

### 링크 페이지 UI 구성
- 고유 링크 전체 주소 표시: `preel.app/{linkId}`
- "링크 복사" 버튼 → 클립보드 복사 + 토스트 메시지
- "공유하기" 버튼 → OS 기본 공유 시트 (선택 사항)

```typescript
import { Share, Platform } from 'react-native';

// OS 공유 시트로 링크 공유
const shareProfileLink = async (linkId: string, name: string): Promise<void> => {
  const fullLink = `preel.app/${linkId}`;
  await Share.share({
    message: Platform.OS === 'ios'
      ? `${name}님의 PR 영상을 확인해보세요!`
      : `${name}님의 PR 영상을 확인해보세요!\n${fullLink}`,
    url: fullLink, // iOS에서만 동작
    title: `${name} - PReel`,
  });
};
```

---

## 주의사항
- linkId는 회원가입 후 프로필 작성 시 한 번만 설정, 이후 변경 불가
- 프로필 저장 시 반드시 linkId 중복 체크를 한번 더 수행 (동시 가입 대비)
- 프로필 미작성 상태에서는 홈 화면 접근 차단 (프로필 작성 화면으로 리다이렉트)
- 이름, 한줄소개의 앞뒤 공백은 trim() 처리 후 저장
