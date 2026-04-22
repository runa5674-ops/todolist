import { useState, useEffect } from 'react';
import {
  doc,
  setDoc,
  serverTimestamp,
  collection,
  query,
  where,
  getDocs,
} from 'firebase/firestore';
import { db } from '@/config/firebase';

// 직군 목록 (주 직군 + 보조 직군, 최대 2개 선택 가능)
export const JOB_CATEGORIES = [
  '개발',
  '디자인',
  '기획',
  '제품/PM',
  '데이터/분석',
  '마케팅',
  '영업',
  '콘텐츠/미디어',
  'HR/인사',
  '경영지원',
  '재무/회계',
  '기타',
] as const;

export type JobCategory = (typeof JOB_CATEGORIES)[number];

// 유효성 검사 에러 타입
type ProfileErrors = {
  name?: string;
  headline?: string;
  jobCategory?: string;
  linkId?: string;
};

// linkId 중복 체크 결과 타입
type LinkIdCheckResult = {
  available: boolean;
  message: string;
};

// linkId 유효성 검사 (영문 소문자 + 숫자만, 3~20자)
const isValidLinkId = (linkId: string): boolean => {
  return /^[a-z0-9]{3,20}$/.test(linkId);
};

// 허용되지 않는 문자 제거 (영문 소문자 + 숫자만 남김)
export const sanitizeLinkId = (input: string): string => {
  return input.toLowerCase().replace(/[^a-z0-9]/g, '');
};

// Firestore에서 linkId 중복 확인
const checkLinkIdAvailable = async (linkId: string): Promise<boolean> => {
  const q = query(
    collection(db, 'users'),
    where('linkId', '==', linkId)
  );
  const snapshot = await getDocs(q);
  return snapshot.empty; // true = 사용 가능
};

export default function useProfileSetup() {
  // 입력값 상태
  const [name, setName] = useState('');
  const [headline, setHeadline] = useState('');
  const [jobCategory, setJobCategory] = useState<JobCategory | ''>('');
  const [jobCategorySub, setJobCategorySub] = useState<JobCategory | ''>('');
  const [linkId, setLinkId] = useState('');

  // UI 상태
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [linkIdCheck, setLinkIdCheck] = useState<LinkIdCheckResult | null>(null);
  const [checkingLinkId, setCheckingLinkId] = useState(false);
  const [saving, setSaving] = useState(false);

  // linkId 입력 시 자동 필터링 + 디바운스 중복 체크
  const handleLinkIdChange = (input: string) => {
    const sanitized = sanitizeLinkId(input);
    setLinkId(sanitized);
    setLinkIdCheck(null); // 입력 변경 시 이전 결과 초기화
  };

  // linkId 디바운스 중복 체크 (500ms 대기 후 실행)
  useEffect(() => {
    if (!linkId || linkId.length < 3) {
      setLinkIdCheck(null);
      return;
    }

    if (!isValidLinkId(linkId)) {
      setLinkIdCheck({
        available: false,
        message: '영문 소문자와 숫자만 사용 가능합니다. (3~20자)',
      });
      return;
    }

    setCheckingLinkId(true);
    const timer = setTimeout(async () => {
      const available = await checkLinkIdAvailable(linkId);
      setLinkIdCheck({
        available,
        message: available ? '사용 가능한 링크입니다.' : '이미 사용 중인 링크입니다.',
      });
      setCheckingLinkId(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [linkId]);

  // 전체 폼 유효성 검사
  const validate = (): boolean => {
    const newErrors: ProfileErrors = {};

    if (!name.trim()) {
      newErrors.name = '이름을 입력해주세요.';
    } else if (name.trim().length > 20) {
      newErrors.name = '이름은 최대 20자까지 가능합니다.';
    }

    if (!headline.trim()) {
      newErrors.headline = '한줄소개를 입력해주세요.';
    } else if (headline.trim().length > 50) {
      newErrors.headline = '한줄소개는 최대 50자까지 가능합니다.';
    }

    if (!jobCategory) {
      newErrors.jobCategory = '직군을 선택해주세요.';
    }

    if (!linkId) {
      newErrors.linkId = '링크 ID를 입력해주세요.';
    } else if (!isValidLinkId(linkId)) {
      newErrors.linkId = '영문 소문자와 숫자만 사용 가능합니다. (3~20자)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 모든 필드 입력 완료 + linkId 사용 가능 여부
  const isFormComplete =
    name.trim().length > 0 &&
    headline.trim().length > 0 &&
    jobCategory !== '' &&
    linkId.length >= 3 &&
    linkIdCheck?.available === true;

  // Firestore에 프로필 저장
  const saveProfile = async (userId: string): Promise<{ success: boolean; error?: string }> => {
    // 유효성 검사
    if (!validate()) {
      return { success: false, error: '입력값을 확인해주세요.' };
    }

    // linkId 중복 한번 더 체크 (동시 가입 대비)
    const available = await checkLinkIdAvailable(linkId);
    if (!available) {
      setLinkIdCheck({ available: false, message: '이미 사용 중인 링크입니다.' });
      return { success: false, error: '이미 사용 중인 링크입니다.' };
    }

    setSaving(true);
    try {
      // users/{userId} 문서에 프로필 저장
      await setDoc(doc(db, 'users', userId), {
        name: name.trim(),
        headline: headline.trim(),
        jobCategory,
        // 보조 직군은 선택 사항이므로 빈 문자열 허용
        jobCategorySub: jobCategorySub || '',
        linkId,
        profileLink: `preel-643d5.web.app/${linkId}`,
        videoCount: 0,
        createdAt: serverTimestamp(),
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: '프로필 저장에 실패했습니다.' };
    } finally {
      setSaving(false);
    }
  };

  return {
    // 입력값
    name,
    setName,
    headline,
    setHeadline,
    jobCategory,
    setJobCategory,
    jobCategorySub,
    setJobCategorySub,
    linkId,
    handleLinkIdChange,

    // 상태
    errors,
    linkIdCheck,
    checkingLinkId,
    saving,
    isFormComplete,

    // 액션
    saveProfile,
  };
}
