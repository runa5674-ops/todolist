import { useState, useEffect } from 'react';
import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
} from 'firebase/firestore';
import { db } from '@/config/firebase';

// 열람 페이지에서 노출할 유저 프로필 타입
// 인증 불필요한 공개 정보만 포함 (email, createdAt 등 민감 정보 제외)
export type UserProfile = {
  userId: string;
  name: string;
  headline: string;
  jobCategory: string;     // 주 직군 (필수)
  jobCategorySub: string;  // 보조 직군 (빈 문자열이면 없음)
  linkId: string;
};

// 열람 페이지에서 노출할 영상 정보 타입
// fileSize, createdAt 등 내부용 정보는 제외
export type VideoItem = {
  id: string;
  userId: string;
  title: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration: number; // 초 단위
  order: number;
};

// useProfileViewer 훅이 반환하는 상태 타입
type UseProfileViewerState = {
  profile: UserProfile | null;
  videos: VideoItem[];
  loading: boolean;
  notFound: boolean;
};

// linkId로 유저 프로필과 영상 목록을 조회하는 훅
// 열람자(비로그인)용이므로 인증 체크 없음
export default function useProfileViewer(linkId: string | undefined) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [notFound, setNotFound] = useState<boolean>(false);

  // linkId로 프로필과 영상을 로드하는 함수
  // 왜 내부 함수로 분리했는지: useEffect 외부에서도 재시도 가능하도록 하기 위함
  const loadProfile = async (id: string): Promise<void> => {
    setLoading(true);
    setNotFound(false);
    setProfile(null);
    setVideos([]);

    try {
      // 1단계: users 컬렉션에서 linkId로 유저 조회
      const userQuery = query(
        collection(db, 'users'),
        where('linkId', '==', id)
      );
      const userSnapshot = await getDocs(userQuery);

      // 유저가 없으면 notFound 처리 후 종료
      if (userSnapshot.empty) {
        setNotFound(true);
        return;
      }

      // 첫 번째 문서 사용 (linkId는 유일해야 함)
      const userDoc = userSnapshot.docs[0];
      const userData = userDoc.data();

      const loadedProfile: UserProfile = {
        userId: userDoc.id,
        name: userData.name ?? '',
        headline: userData.headline ?? '',
        jobCategory: userData.jobCategory ?? '',
        // 기존 유저는 필드가 없을 수 있으므로 빈 문자열로 폴백
        jobCategorySub: userData.jobCategorySub ?? '',
        linkId: userData.linkId ?? '',
      };
      setProfile(loadedProfile);

      // 2단계: videos 컬렉션에서 userId로 영상 목록 조회 (order 오름차순)
      const videoQuery = query(
        collection(db, 'videos'),
        where('userId', '==', userDoc.id),
        orderBy('order', 'asc')
      );
      const videoSnapshot = await getDocs(videoQuery);

      const loadedVideos: VideoItem[] = videoSnapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          userId: data.userId ?? '',
          title: data.title ?? '',
          videoUrl: data.videoUrl ?? '',
          thumbnailUrl: data.thumbnailUrl ?? '',
          duration: data.duration ?? 0,
          order: data.order ?? 0,
        };
      });
      setVideos(loadedVideos);
    } catch (error) {
      // 쿼리 실패 시에도 notFound로 처리 (네트워크/권한 에러 포함)
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  // linkId가 변경될 때마다 재조회
  useEffect(() => {
    if (!linkId) {
      setLoading(false);
      setNotFound(true);
      return;
    }
    loadProfile(linkId);
  }, [linkId]);

  const state: UseProfileViewerState = {
    profile,
    videos,
    loading,
    notFound,
  };

  return {
    ...state,
    loadProfile,
  };
}
