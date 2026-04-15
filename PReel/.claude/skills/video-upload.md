# Video Upload SKILL - PReel 프로젝트 전용

## 개요
PReel에서 영상 업로드는 핵심 기능이다.
갤러리 선택 또는 직접 촬영 후 Firebase Storage에 업로드한다.

---

## 사용 패키지
```bash
npx expo install expo-image-picker
npx expo install expo-av
npx expo install expo-file-system
```

---

## 업로드 제한 정책
```
영상 개수: 유저당 최대 3개
영상 길이: 최대 180초 (3분)
영상 용량: 최대 104857600 바이트 (100MB)
```

---

## 영상 선택 (갤러리 or 촬영)

```typescript
import * as ImagePicker from 'expo-image-picker';

// 영상 선택 결과 타입 정의
type VideoPickResult = {
  uri: string;           // 영상 파일 경로
  duration: number;      // 영상 길이 (밀리초)
  fileSize: number;      // 파일 크기 (바이트)
};

// 갤러리에서 영상 선택
const pickVideoFromGallery = async (): Promise<VideoPickResult | null> => {
  // 갤러리 접근 권한 요청
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    alert('갤러리 접근 권한이 필요합니다.');
    return null;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Videos,
    allowsEditing: false,
    quality: 1,
  });

  if (result.canceled) return null;

  const asset = result.assets[0];
  return {
    uri: asset.uri,
    duration: asset.duration ?? 0,  // 밀리초 단위
    fileSize: asset.fileSize ?? 0,
  };
};

// 카메라로 직접 촬영
const recordVideo = async (): Promise<VideoPickResult | null> => {
  // 카메라 접근 권한 요청
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    alert('카메라 접근 권한이 필요합니다.');
    return null;
  }

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Videos,
    allowsEditing: false,
    quality: 1,
    videoMaxDuration: 180,           // 최대 180초로 카메라 단에서 제한
  });

  if (result.canceled) return null;

  const asset = result.assets[0];
  return {
    uri: asset.uri,
    duration: asset.duration ?? 0,
    fileSize: asset.fileSize ?? 0,
  };
};
```

---

## 업로드 전 유효성 검사

```typescript
type ValidationResult = {
  valid: boolean;
  message: string;
};

const validateVideo = (
  duration: number,      // 밀리초 단위
  fileSize: number,      // 바이트 단위
  videoCount: number     // 현재 업로드된 영상 개수
): ValidationResult => {

  // 영상 개수 체크
  if (videoCount >= 3) {
    return { valid: false, message: '영상은 최대 3개까지 업로드할 수 있습니다.' };
  }

  // 영상 길이 체크 (밀리초 → 초 변환)
  if (duration / 1000 > 180) {
    return { valid: false, message: '영상은 최대 3분(180초)까지 업로드할 수 있습니다.' };
  }

  // 영상 용량 체크
  if (fileSize > 104857600) {
    return { valid: false, message: '영상 파일 크기는 최대 100MB까지 가능합니다.' };
  }

  return { valid: true, message: '' };
};
```

---

## 전체 업로드 플로우

```typescript
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage, db } from '@/config/firebase';
import { collection, addDoc, serverTimestamp, doc, updateDoc, increment } from 'firebase/firestore';

type UploadVideoParams = {
  userId: string;
  title: string;
  uri: string;
  duration: number;      // 밀리초 단위
  fileSize: number;
  order: number;
  onProgress: (progress: number) => void;
};

const uploadVideoFull = async ({
  userId,
  title,
  uri,
  duration,
  fileSize,
  order,
  onProgress,
}: UploadVideoParams): Promise<string> => {

  // 1단계: 파일 URI를 Blob으로 변환
  const response = await fetch(uri);
  const blob = await response.blob();

  // 2단계: 고유 videoId 생성 (Firestore 문서 ID 미리 생성)
  const videoRef = doc(collection(db, 'videos'));
  const videoId = videoRef.id;

  // 3단계: Storage에 영상 파일 업로드
  const storageRef = ref(storage, `videos/${userId}/${videoId}.mp4`);

  const videoUrl = await new Promise<string>((resolve, reject) => {
    const uploadTask = uploadBytesResumable(storageRef, blob);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        // 업로드 진행률 콜백
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        onProgress(progress);
      },
      reject,
      async () => {
        const url = await getDownloadURL(uploadTask.snapshot.ref);
        resolve(url);
      }
    );
  });

  // 4단계: Firestore에 영상 정보 저장
  await addDoc(collection(db, 'videos'), {
    userId,
    title,
    videoUrl,
    thumbnailUrl: '',              // 추후 썸네일 기능 추가 시 업데이트
    duration: Math.floor(duration / 1000),  // 밀리초 → 초 변환
    fileSize,
    order,
    createdAt: serverTimestamp(),
  });

  // 5단계: 유저의 videoCount 1 증가
  await updateDoc(doc(db, 'users', userId), {
    videoCount: increment(1),
  });

  return videoId;
};
```

---

## 주의사항
- 영상 선택 후 반드시 validateVideo()로 유효성 검사 먼저 실행
- 업로드 중 progress UI를 반드시 표시해야 함 (사용자가 멈춘 줄 앎)
- 업로드 실패 시 Storage에 올라간 파일 삭제 처리 필요 (부분 업로드 방지)
- duration은 expo-image-picker에서 밀리초로 반환되므로 저장 시 초로 변환 필수
