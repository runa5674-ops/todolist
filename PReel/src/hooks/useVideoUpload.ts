import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import {
  collection,
  doc,
  addDoc,
  deleteDoc,
  updateDoc,
  increment,
  serverTimestamp,
  query,
  where,
  orderBy,
  getDocs,
} from 'firebase/firestore';
import { db, storage } from '@/config/firebase';

// 영상 선택 결과 타입
export type VideoPickResult = {
  uri: string;
  duration: number; // 밀리초 단위
  fileSize: number; // 바이트 단위
};

// 영상 정보 타입 (Firestore에서 조회)
export type VideoItem = {
  id: string;
  userId: string;
  title: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration: number; // 초 단위
  fileSize: number;
  order: number;
  createdAt: unknown;
};

// 유효성 검사 결과 타입
type ValidationResult = {
  valid: boolean;
  message: string;
};

// 제한 상수
const MAX_VIDEO_COUNT = 3;
const MAX_DURATION_SEC = 180;
const MAX_FILE_SIZE = 104857600; // 100MB

// 갤러리에서 영상 선택
const pickVideoFromGallery = async (): Promise<VideoPickResult | null> => {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    alert('갤러리 접근 권한이 필요합니다.');
    return null;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['videos'],
    allowsEditing: false,
    quality: 1,
  });

  if (result.canceled) return null;

  const asset = result.assets[0];
  return {
    uri: asset.uri,
    duration: asset.duration ?? 0,
    fileSize: asset.fileSize ?? 0,
  };
};

// 카메라로 직접 촬영
const recordVideo = async (): Promise<VideoPickResult | null> => {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    alert('카메라 접근 권한이 필요합니다.');
    return null;
  }

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['videos'],
    allowsEditing: false,
    quality: 1,
    videoMaxDuration: MAX_DURATION_SEC,
  });

  if (result.canceled) return null;

  const asset = result.assets[0];
  return {
    uri: asset.uri,
    duration: asset.duration ?? 0,
    fileSize: asset.fileSize ?? 0,
  };
};

// 영상 제한 정책 검사
const validateVideo = (
  duration: number, // 밀리초 단위
  fileSize: number,
  videoCount: number
): ValidationResult => {
  if (videoCount >= MAX_VIDEO_COUNT) {
    return { valid: false, message: '영상은 최대 3개까지 업로드할 수 있습니다.' };
  }
  // 밀리초 → 초 변환 후 검사
  if (duration / 1000 > MAX_DURATION_SEC) {
    return { valid: false, message: '영상은 최대 3분(180초)까지 업로드할 수 있습니다.' };
  }
  if (fileSize > MAX_FILE_SIZE) {
    return { valid: false, message: '영상 파일 크기는 최대 100MB까지 가능합니다.' };
  }
  return { valid: true, message: '' };
};

// 유저의 영상 목록 조회
const fetchUserVideos = async (userId: string): Promise<VideoItem[]> => {
  const q = query(
    collection(db, 'videos'),
    where('userId', '==', userId),
    orderBy('order', 'asc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as VideoItem[];
};

export default function useVideoUpload() {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  // 영상 업로드 전체 플로우
  const uploadVideo = async (
    userId: string,
    title: string,
    uri: string,
    duration: number, // 밀리초
    fileSize: number,
    order: number
  ): Promise<{ success: boolean; error?: string }> => {
    setUploading(true);
    setProgress(0);

    try {
      // 1단계: URI → Blob 변환
      const response = await fetch(uri);
      const blob = await response.blob();

      // 2단계: Firestore에서 videoId 사전 생성
      const videoDocRef = doc(collection(db, 'videos'));
      const videoId = videoDocRef.id;

      // 3단계: Storage에 업로드
      const storageRef = ref(storage, `videos/${userId}/${videoId}.mp4`);
      const videoUrl = await new Promise<string>((resolve, reject) => {
        const uploadTask = uploadBytesResumable(storageRef, blob);

        uploadTask.on(
          'state_changed',
          (snapshot) => {
            // 진행률 업데이트
            const pct = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setProgress(Math.round(pct));
          },
          reject,
          async () => {
            const url = await getDownloadURL(uploadTask.snapshot.ref);
            resolve(url);
          }
        );
      });

      // 4단계: Firestore에 영상 메타데이터 저장
      await addDoc(collection(db, 'videos'), {
        userId,
        title,
        videoUrl,
        thumbnailUrl: '',
        duration: Math.floor(duration / 1000), // 밀리초 → 초
        fileSize,
        order,
        createdAt: serverTimestamp(),
      });

      // 5단계: 유저 videoCount 증가
      await updateDoc(doc(db, 'users', userId), {
        videoCount: increment(1),
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: '영상 업로드에 실패했습니다.' };
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  // 영상 삭제
  const deleteVideo = async (
    userId: string,
    videoId: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      // Storage에서 파일 삭제
      const storageRef = ref(storage, `videos/${userId}/${videoId}.mp4`);
      await deleteObject(storageRef).catch(() => {
        // 파일이 없어도 무시 (이미 삭제된 경우)
      });

      // Firestore에서 문서 삭제
      await deleteDoc(doc(db, 'videos', videoId));

      // 유저 videoCount 감소
      await updateDoc(doc(db, 'users', userId), {
        videoCount: increment(-1),
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: '영상 삭제에 실패했습니다.' };
    }
  };

  return {
    // 영상 선택
    pickVideoFromGallery,
    recordVideo,

    // 유효성 검사
    validateVideo,

    // 영상 목록 조회
    fetchUserVideos,

    // 업로드
    uploadVideo,
    uploading,
    progress,

    // 삭제
    deleteVideo,
  };
}
